import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserRole } from "@/domain/auth/types";

interface AddUserDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  newUserData: {
    name: string;
    username: string;
    password: string;
    role: UserRole;
  };
  setNewUserData: React.Dispatch<
    React.SetStateAction<{
      name: string;
      username: string;
      password: string;
      role: UserRole;
    }>
  >;
  onSubmit: (e: React.FormEvent) => void;
}

export function AddUserDialog({
  isOpen,
  onOpenChange,
  newUserData,
  setNewUserData,
  onSubmit,
}: AddUserDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Pengguna Baru</DialogTitle>
          <DialogDescription>
            Buat akun kasir atau administrator untuk mengakses aplikasi POS.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-3.5 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="u_name">Nama Lengkap *</Label>
            <Input
              id="u_name"
              value={newUserData.name}
              onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
              placeholder="Contoh: Siti Rahma"
              required
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="u_username">Username Login *</Label>
            <Input
              id="u_username"
              value={newUserData.username}
              onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
              placeholder="siti_kasir"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="u_pass">Password *</Label>
              <Input
                id="u_pass"
                type="password"
                value={newUserData.password}
                onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="u_role">Peran (Role)</Label>
              <Select
                value={newUserData.role}
                onValueChange={(val) => setNewUserData({ ...newUserData, role: val as UserRole })}
              >
                <SelectTrigger id="u_role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UserRole.CASHIER}>Kasir</SelectItem>
                  <SelectItem value={UserRole.ADMIN}>Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" className="font-bold">
              Daftarkan Pengguna
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}