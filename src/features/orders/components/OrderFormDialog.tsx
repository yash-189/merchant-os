"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { customerQueries } from "@/features/customers";
import { clientHttp } from "@/lib/http";
import { moneyLabel } from "@/shared/utils/formatMoney";
import { Button } from "@/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { Input } from "@/ui/primitives/input";
import { Label } from "@/ui/primitives/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import { ORDER_STATUSES } from "../constants";
import { useCreateOrder } from "../hooks/useOrders";
import type { OrderStatus } from "../types/order.types";

const STATUS_ITEMS = ORDER_STATUSES.map((status) => ({
  value: status,
  label: `${status.charAt(0).toUpperCase()}${status.slice(1)}`,
}));

interface OrderFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OrderFormDialog({ open, onOpenChange }: OrderFormDialogProps) {
  const { data: customersPage } = useQuery(
    customerQueries.list(clientHttp, { search: "", status: "all", page: 1 }),
  );
  const customers = customersPage?.items ?? [];
  const createOrder = useCreateOrder();

  const [customerId, setCustomerId] = useState("");
  const [totalDollars, setTotalDollars] = useState("129.00");
  const [status, setStatus] = useState<OrderStatus>("pending");

  const activeCustomerId = customerId || customers[0]?.id || "";
  const customerItems = customers.map((c) => ({
    value: c.id,
    label: `${c.name} (${c.company || c.email})`,
  }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsedTotal = Number(totalDollars);
    if (
      !activeCustomerId ||
      !Number.isFinite(parsedTotal) ||
      parsedTotal <= 0
    ) {
      return;
    }
    createOrder.mutate(
      {
        customerId: activeCustomerId,
        total: Math.round(parsedTotal * 100),
        status,
      },
      {
        onSuccess: () => {
          setTotalDollars("2499.00");
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New order</DialogTitle>
          <DialogDescription>
            Create a customer order in MerchantOS.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="order-customer">Customer</Label>
            <Select
              items={customerItems}
              value={activeCustomerId}
              onValueChange={(value) => value && setCustomerId(value)}
            >
              <SelectTrigger id="order-customer" className="w-full">
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                {customerItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="order-total">{moneyLabel("Total")}</Label>
              <Input
                id="order-total"
                type="number"
                step="0.01"
                min="1"
                value={totalDollars}
                onChange={(event) => setTotalDollars(event.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="order-status">Status</Label>
              <Select
                items={STATUS_ITEMS}
                value={status}
                onValueChange={(value) =>
                  value && setStatus(value as OrderStatus)
                }
              >
                <SelectTrigger id="order-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createOrder.isPending || !activeCustomerId}
            >
              {createOrder.isPending ? "Creating..." : "Create order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
