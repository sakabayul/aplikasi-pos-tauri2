const DB_NAME: &str = "pos_toko.db";

use chrono::{Local, SecondsFormat, Utc};
use rusqlite::{params, Connection, OptionalExtension};
use serde::Deserialize;
use std::collections::HashMap;
use std::path::PathBuf;
use tauri::Manager;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CheckoutItem {
    product_id: i64,
    product_name: String,
    price_at_sale: i64,
    cost_at_sale: i64,
    quantity: i64,
    discount_amount: i64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CheckoutRequest {
    cashier_id: i64,
    customer_id: Option<i64>,
    items: Vec<CheckoutItem>,
    discount_amount: i64,
    payment_method: String,
    amount_paid: i64,
    notes: Option<String>,
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct CheckoutResponse {
    transaction_id: i64,
    invoice_number: String,
}

#[tauri::command]
fn checkout_transaction(
    app: tauri::AppHandle,
    request: CheckoutRequest,
) -> Result<CheckoutResponse, String> {
    if request.items.is_empty() {
        return Err("Keranjang belanja masih kosong.".into());
    }

    let total = request.items.iter().try_fold(0_i64, |sum, item| {
        if item.quantity <= 0 {
            return Err(format!("Jumlah item '{}' tidak valid.", item.product_name));
        }
        let line_total = item
            .price_at_sale
            .checked_mul(item.quantity)
            .and_then(|value| value.checked_sub(item.discount_amount))
            .unwrap_or(0);
        sum.checked_add(line_total.max(0))
            .ok_or_else(|| "Total transaksi terlalu besar.".to_string())
    })? - request.discount_amount;
    let total = total.max(0);
    if request.payment_method == "cash" && request.amount_paid < total {
        return Err("Uang tunai kurang dari total tagihan.".into());
    }

    let db_path: PathBuf = app
        .path()
        .app_config_dir()
        .map_err(|error| error.to_string())?
        .join(DB_NAME);
    let mut connection = Connection::open(db_path).map_err(|error| error.to_string())?;
    connection
        .execute_batch("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 10000;")
        .map_err(|error| error.to_string())?;

    let transaction = connection
        .transaction()
        .map_err(|error| error.to_string())?;
    let result = (|| -> rusqlite::Result<CheckoutResponse> {
        let now = Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true);
        let prefix = format!("INV-{}", Local::now().format("%Y%m%d%H%M%S"));
        let last_invoice: Option<String> = transaction
      .query_row(
        "SELECT invoice_number FROM transactions WHERE invoice_number LIKE ?1 ORDER BY id DESC LIMIT 1",
        params![format!("{}-%", prefix)],
        |row| row.get(0),
      )
      .optional()?;
        let sequence = last_invoice
            .and_then(|invoice| {
                invoice
                    .rsplit('-')
                    .next()
                    .and_then(|value| value.parse::<i64>().ok())
            })
            .unwrap_or(0)
            + 1;
        let invoice_number = format!("{}-{:04}", prefix, sequence);

        let mut requested_quantities: HashMap<i64, i64> = HashMap::new();
        for item in &request.items {
            let requested = requested_quantities.entry(item.product_id).or_insert(0);
            *requested = requested.checked_add(item.quantity).ok_or_else(|| {
                rusqlite::Error::InvalidParameterName("Jumlah item terlalu besar.".into())
            })?;
        }

        let mut remaining_stock: HashMap<i64, i64> = HashMap::new();
        for (product_id, requested_quantity) in &requested_quantities {
            let (product_name, stock): (String, i64) = transaction.query_row(
                "SELECT name, stock FROM products WHERE id = ?1",
                params![product_id],
                |row| Ok((row.get(0)?, row.get(1)?)),
            )?;
            if stock < *requested_quantity {
                return Err(rusqlite::Error::InvalidParameterName(format!(
                    "Stok '{}' tidak mencukupi. Tersedia: {}, diminta: {}.",
                    product_name, stock, requested_quantity
                )));
            }
            remaining_stock.insert(*product_id, stock);
        }

        transaction.execute(
      "INSERT INTO transactions (invoice_number, user_id, customer_id, subtotal, discount, tax, total_amount, payment_method, payment_status, cash_received, change_returned, notes, created_at) VALUES (?1, ?2, ?3, ?4, 0, 0, ?5, ?6, 'completed', ?7, ?8, ?9, ?10)",
      params![invoice_number, request.cashier_id, request.customer_id, total + request.discount_amount, total, request.payment_method, request.amount_paid, request.amount_paid - total, request.notes, now],
    )?;
        let transaction_id = transaction.last_insert_rowid();

        for item in &request.items {
            let item_subtotal = (item.price_at_sale * item.quantity - item.discount_amount).max(0);
            transaction.execute(
        "INSERT INTO transaction_items (transaction_id, product_id, quantity, price_at_sale, cost_at_sale, discount, subtotal) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![transaction_id, item.product_id, item.quantity, item.price_at_sale, item.cost_at_sale, item.discount_amount, item_subtotal],
      )?;
            let stock = remaining_stock.get_mut(&item.product_id).ok_or_else(|| {
                rusqlite::Error::InvalidParameterName(format!(
                    "Produk dengan ID {} tidak ditemukan.",
                    item.product_id
                ))
            })?;
            let stock_before = *stock;
            let stock_after = stock_before - item.quantity;
            *stock = stock_after;
            transaction.execute(
                "UPDATE products SET stock = ?1, updated_at = ?2 WHERE id = ?3",
                params![stock_after, now, item.product_id],
            )?;
            transaction.execute(
        "INSERT INTO stock_movements (product_id, type, quantity, stock_before, stock_after, reference_type, reference_id, note, created_by, created_at) VALUES (?1, 'SALE', ?2, ?3, ?4, 'transaction', ?5, ?6, ?7, ?8)",
        params![item.product_id, -item.quantity, stock_before, stock_after, transaction_id, format!("Penjualan kasir {}", invoice_number), request.cashier_id, now],
      )?;
        }

        Ok(CheckoutResponse {
            transaction_id,
            invoice_number,
        })
    })();

    match result {
        Ok(response) => {
            transaction.commit().map_err(|error| error.to_string())?;
            Ok(response)
        }
        Err(error) => Err(error.to_string()),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .invoke_handler(tauri::generate_handler![checkout_transaction])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
