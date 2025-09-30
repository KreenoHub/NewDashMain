"use client";

import { Header } from "@/components/Header";
import { DataTable } from "@/components/ui/NiceTable";
import { type ColumnDef } from "@tanstack/react-table";
import * as React from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { FaultDialog } from "@/components/FaultDialog";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { collection, doc, setDoc } from "firebase/firestore";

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

  const handleSaveToDb = async () => {
    const vehiclesCollection = collection(db, "vehicles");
    try {
      for (const row of data) {
        // Using 'zain' as the VehicleSerial and document ID
        const vehicleDocRef = doc(vehiclesCollection, String(row.zain));
        const { id, ...rowData } = row; // Omit the local 'id' field if not needed in Firestore
        await setDoc(vehicleDocRef, {
          VehicleSerial: row.zain,
          ...rowData,
        });
      }
      alert("Data saved to Firestore successfully!");
    } catch (error) {
      console.error("Error saving data to Firestore: ", error);
      alert("Failed to save data to Firestore.");
    }
  };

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
      cell: ({ row }) => {
        const isFit = row.getValue("fitness") as boolean;
        
        return (
           <div className="flex justify-center">
            <FaultDialog isEnabled={!isFit}/>
           </div>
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
        <div className="mb-4 flex justify-end">
            <Button onClick={handleSaveToDb}>שמור ב-DB</Button>
        </div>
        <DataTable columns={columns} data={data} meta={{ updateData }} dir="rtl" />
      </main>
    </>
  );
}
