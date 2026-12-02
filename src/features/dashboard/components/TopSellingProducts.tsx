import Link from "next/link";
import { Routes } from "@/lib/routes";
import { formatMoney } from "@/shared/utils/formatMoney";
import { Card, CardContent } from "@/ui/primitives/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import type { TopProduct } from "../types";

interface TopSellingProductsProps {
  products: TopProduct[];
}

export function TopSellingProducts({ products }: TopSellingProductsProps) {
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm">Top Selling Products</h2>
          <Link
            href={Routes.products}
            className="text-muted-foreground text-xs underline-offset-4 hover:text-foreground hover:underline"
          >
            View catalog
          </Link>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-border border-b bg-muted/35 hover:bg-transparent">
              <TableHead className="font-normal text-muted-foreground text-xs">
                Name
              </TableHead>
              <TableHead className="text-center font-normal text-muted-foreground text-xs">
                Price
              </TableHead>
              <TableHead className="text-center font-normal text-muted-foreground text-xs">
                Quantity
              </TableHead>
              <TableHead className="text-center font-normal text-muted-foreground text-xs">
                Amount
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id} className="border-0">
                <TableCell className="font-normal text-xs leading-4.5">
                  {product.name}
                </TableCell>
                <TableCell className="text-center font-normal text-xs tabular-nums leading-4.5">
                  {formatMoney(product.priceCents)}
                </TableCell>
                <TableCell className="text-center font-normal text-xs tabular-nums leading-4.5">
                  {product.quantity}
                </TableCell>
                <TableCell className="text-center font-normal text-xs tabular-nums leading-4.5">
                  {formatMoney(product.amountCents)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
