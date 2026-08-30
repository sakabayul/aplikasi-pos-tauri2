import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserRole, type User } from "@/domain/auth/types";

interface UserManagementTabProps {
  users: User[];
  onOpenAddUser: () => void;
}

export function UserManagementTab({ users, onOpenAddUser }: UserManagementTabProps) {
  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="text-base font-bold">Daftar Pengguna Sistem</CardTitle>
          <CardDescription className="text-xs">
            Kelola akun login untuk peran Administrator dan Kasir toko.
          </CardDescription>
        </div>
        <Button onClick={onOpenAddUser} className="gap-2 font-bold text-xs h-9">
          <Plus className="h-4 w-4" />
          <span>Tambah Pengguna</span>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <caption className="sr-only">Daftar akun pengguna sistem kasir dan admin</caption>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead>Nama Pengguna</TableHead>
              <TableHead>Username Login</TableHead>
              <TableHead className="text-center">Peran (Role)</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Tanggal Terdaftar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-semibold text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <span>{u.name}</span>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  @{u.username}
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant={u.role === UserRole.ADMIN ? "default" : "secondary"}
                    className="text-[10px] font-semibold uppercase"
                  >
                    {u.role === UserRole.ADMIN ? "Administrator" : "Kasir"}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="success" className="text-[10px]">
                    Aktif
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  {new Date(u.createdAt).toLocaleDateString("id-ID")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}