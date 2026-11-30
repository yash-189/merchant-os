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
            <TableRow>
              <TableHead className="text-muted-foreground text-xs">
                Name
              </TableHead>
              <TableHead className="text-right text-muted-foreground text-xs">
                Price
              </TableHead>
              <TableHead className="text-right text-muted-foreground text-xs">
                Quantity
              </TableHead>
              <TableHead className="text-right text-muted-foreground text-xs">
                Amount
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium text-xs sm:text-sm">
                  {product.name}
                </TableCell>
                <TableCell className="text-right text-xs tabular-nums sm:text-sm">
                  {formatMoney(product.priceCents)}
                </TableCell>
                <TableCell className="text-right text-xs tabular-nums sm:text-sm">
                  {product.quantity}
                </TableCell>
                <TableCell className="text-right font-medium text-xs tabular-nums sm:text-sm">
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
