"use client";

import { Header } from "@/components/Header";
import { DataTable } from "@/components/ui/NiceTable";
import { type ColumnDef } from "@tanstack/react-table";
import * as React from "react";
import { Input } from "@/components/ui/input";

type Payment = {
  id: string;
  amount: number;
  status: "pending" | "processing" | "success" | "failed";
  email: string;
};

const initialData: Payment[] = [
  { id: "m5gr84i9", amount: 316, status: "success", email: "ken99@yahoo.com" },
  { id: "3u1reuv4", amount: 242, status: "success", email: "Abe45@gmail.com" },
  { id: "derv1ws0", amount: 837, status: "processing", email: "Monserrat44@gmail.com" },
  { id: "5kma53ae", amount: 874, status: "success", email: "Silas22@gmail.com" },
  { id: "bhqecj4p", amount: 721, status: "failed", email: "carmella@hotmail.com" },
];

export default function DataPage() {
  const [data, setData] = React.useState(initialData);

  const columns: ColumnDef<Payment>[] = [
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as string;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "status", value);
        };
        
        React.useEffect(() => {
          setValue(initialValue)
        }, [initialValue])

        return (
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={onBlur}
            className="w-full"
          />
        );
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as string;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "email", value);
        };
        
        React.useEffect(() => {
          setValue(initialValue)
        }, [initialValue])

        return (
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={onBlur}
            className="w-full"
          />
        );
      },
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as number;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "amount", value);
        };
        
        React.useEffect(() => {
          setValue(initialValue)
        }, [initialValue])

        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            onBlur={onBlur}
            className="w-full"
          />
        );
      },
    },
  ];

  const updateData = (rowIndex: number, columnId: string, value: any) => {
    setData((old) =>
      old.map((row, index) => {
        if (index === rowIndex) {
          return {
            ...old[rowIndex],
            [columnId]: value,
          };
        }
        return row;
      })
    );
  };

  return (
    <>
      <Header />
      <main className="container mx-auto py-10">
        <DataTable columns={columns} data={data} meta={{ updateData }} dir="rtl" />
      </main>
    </>
  );
}
