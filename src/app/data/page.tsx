"use client";

import { Header } from "@/components/Header";
import { DataTable } from "@/components/ui/NiceTable";
import { type ColumnDef } from "@tanstack/react-table";
import * as React from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

type Payment = {
  id: string;
  zain: boolean;
  type: string;
  framework: string;
  location: string;
  fitness: string;
  faultCard: string;
  notes: string;
};

const initialData: Payment[] = [
  { id: "m5gr84i9", zain: true, type: "סוג 1", framework: "מסגרת א", location: "מיקום 1", fitness: "כשיר", faultCard: "כן", notes: "אין" },
  { id: "3u1reuv4", zain: false, type: "סוג 2", framework: "מסגרת ב", location: "מיקום 2", fitness: "לא כשיר", faultCard: "לא", notes: "בדיקה" },
  { id: "derv1ws0", zain: true, type: "סוג 1", framework: "מסגרת ג", location: "מיקום 3", fitness: "כשיר", faultCard: "כן", notes: "אין" },
  { id: "5kma53ae", zain: false, type: "סוג 3", framework: "מסגרת א", location: "מיקום 1", fitness: "כשיר", faultCard: "לא", notes: "בטיפול" },
  { id: "bhqecj4p", zain: true, type: "סוג 2", framework: "מסגרת ב", location: "מיקום 2", fitness: "לא כשיר", faultCard: "כן", notes: "תקול" },
];

export default function DataPage() {
  const [data, setData] = React.useState(initialData);

  const columns: ColumnDef<Payment>[] = [
    {
      accessorKey: "zain",
      header: "צ'",
      cell: ({ row, table }) => {
        const { updateData } = table.options.meta as any;
        return (
          <Checkbox
            checked={row.original.zain}
            onCheckedChange={(value) => {
              updateData(row.index, "zain", !!value);
            }}
            aria-label="בחר שורה"
          />
        );
      },
    },
    {
      accessorKey: "type",
      header: "סוג",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as string;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "type", value);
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
      accessorKey: "framework",
      header: "מסגרת",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as string;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "framework", value);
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
      accessorKey: "location",
      header: "מיקום",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as string;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "location", value);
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
      accessorKey: "fitness",
      header: "כשירות",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as string;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "fitness", value);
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
      accessorKey: "faultCard",
      header: "כרטיס תקלה",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as string;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "faultCard", value);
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
      accessorKey: "notes",
      header: "הערות",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as string;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "notes", value);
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
