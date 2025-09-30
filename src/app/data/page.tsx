"use client";

import { Header } from "@/components/Header";
import { DataTable } from "@/components/ui/NiceTable";
import { type ColumnDef } from "@tanstack/react-table";
import * as React from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { FaultDialog } from "@/components/FaultDialog";

type Payment = {
  id: string;
  zain: number;
  type: string;
  framework: string;
  location: string;
  fitness: boolean;
  faultCard: string;
  notes: string;
};

const initialData: Payment[] = [
  { id: "m5gr84i9", zain: 1, type: "סוג 1", framework: "מסגרת א", location: "מיקום 1", fitness: true, faultCard: "", notes: "אין" },
  { id: "3u1reuv4", zain: 2, type: "סוג 2", framework: "מסגרת ב", location: "מיקום 2", fitness: false, faultCard: "לא", notes: "בדיקה" },
  { id: "derv1ws0", zain: 3, type: "סוג 1", framework: "מסגרת ג", location: "מיקום 3", fitness: true, faultCard: "", notes: "אין" },
  { id: "5kma53ae", zain: 4, type: "סוג 3", framework: "מסגרת א", location: "מיקום 1", fitness: true, faultCard: "", notes: "בטיפול" },
  { id: "bhqecj4p", zain: 5, type: "סוג 2", framework: "מסגרת ב", location: "מיקום 2", fitness: false, faultCard: "כן", notes: "תקול" },
];

export default function DataPage() {
  const [data, setData] = React.useState(initialData);

  const updateData = React.useCallback((rowIndex: number, columnId: string, value: any) => {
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
  }, []);

  const columns: ColumnDef<Payment>[] = [
    {
      accessorKey: "zain",
      header: "צ'",
      cell: ({ row, table, getValue }) => {
        const initialValue = getValue() as number;
        const [value, setValue] = React.useState(initialValue);
        const { updateData } = table.options.meta as any;

        const onBlur = () => {
          updateData(row.index, "zain", value);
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
        const initialValue = getValue() as boolean;
        const { updateData } = table.options.meta as any;

        return (
          <div className="flex justify-center">
            <Checkbox
              checked={initialValue}
              onCheckedChange={(value) => {
                updateData(row.index, "fitness", value);
              }}
              aria-label="Fitness status"
            />
          </div>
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
        const isFit = row.getValue("fitness") as boolean;

        const onBlur = () => {
          updateData(row.index, "faultCard", value);
        };

        React.useEffect(() => {
          setValue(initialValue)
        }, [initialValue]);

        React.useEffect(() => {
          if (isFit && value !== '') {
            setValue('');
            if (updateData) {
              updateData(row.index, 'faultCard', '');
            }
          }
        }, [isFit, value, row.index, updateData]);
        
        return (
          <Input
            value={isFit ? "" : value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={onBlur}
            className="w-full"
            disabled={isFit}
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

  return (
    <>
      <Header />
      <main className="container mx-auto py-10">
        <DataTable columns={columns} data={data} meta={{ updateData }} dir="rtl" />
        <div className="mt-8 flex justify-center">
            <FaultDialog />
        </div>
      </main>
    </>
  );
}
