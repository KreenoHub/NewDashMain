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
import { doc, setDoc, Timestamp, collection, writeBatch } from "firebase/firestore";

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
    try {
      const batch = writeBatch(db);

      // 1. /users/{userId}
      const userRef = doc(db, "users", "uid_tech_001");
      batch.set(userRef, {
        personalId: "1234567",
        role: "technician",
        battalionId: "bat-51",
      });

      // 2. /whitelist/{personalId}
      const whitelistRef = doc(db, "whitelist", "1234567");
      batch.set(whitelistRef, {
        role: "technician",
        battalionId: "bat-51",
      });

      // 3. /battalions/{battalionId}
      const battalionRef = doc(db, "battalions", "bat-51");
      batch.set(battalionRef, {
        name: "Battalion 51",
        location: "South District",
        commanderId: "uid_cmdr_001",
        vehiclesTotal: 120,
        vehiclesAvailable: 93,
      });

      // 4. /vehicles/{vehicleId}
      const now = Timestamp.now();
      const vehicleRef = doc(db, "vehicles", "veh_namer_ax12345");
      batch.set(vehicleRef, {
        serialId: "NAMER-AX12345",
        platformType: "NAMER",
        battalionId: "bat-51",
        availability: "IN_MAINT",
        location: { base: "Tzeelim", area: "Hangar 3" },
        unitDeployment: "Coy A / Plt 2",
        statusNotes: "Secondary engine vibration; awaiting part approval",
        healthScore: 72,
        lastUpdatedAt: now,
        archived: false,
      });

      // 4a. /vehicles/{vehicleId}/faults/{faultId}
      const faultRef = doc(db, "vehicles/veh_namer_ax12345/faults", "fault_001");
      const discoveredAt = Timestamp.fromMillis(now.toMillis() - 2 * 60 * 60 * 1000); // 2 hours ago
      batch.set(faultRef, {
        title: "Secondary engine vibration",
        description: "Abnormal vibration above 2,500 RPM",
        severity: "HIGH",
        discoveredAt: discoveredAt,
        discoveredBy: "uid_tech_001",
        status: "IN_PROGRESS",
        etaFix: null,
        platformData: { engineModel: "XYZ-2000", rpmThreshold: 2500 },
      });

      // 4b. /vehicles/{vehicleId}/maintenanceLogs/{logId}
      const logRef = doc(db, "vehicles/veh_namer_ax12345/maintenanceLogs", "log_2025_10_01_001");
      const logTimestamp = Timestamp.fromMillis(now.toMillis() - 1 * 60 * 60 * 1000); // 1 hour ago
      batch.set(logRef, {
        performedBy: "uid_tech_001",
        action: "Engine mount inspection",
        timestamp: logTimestamp,
        notes: "Mount shows wear; ordering replacements.",
        partsUsed: [{ partId: "CAT-ENG-MOUNT-22", qty: 1 }],
      });
      
      // 5. /sparePartRequests/{requestId}
      const requestRef = doc(db, "sparePartRequests", "req_000019");
      batch.set(requestRef, {
        vehicleId: "veh_namer_ax12345",
        faultId: "fault_001",
        requestedBy: "uid_tech_001",
        battalionId: "bat-51",
        items: [
          { sparePartName: "Secondary Engine Mount", catalogId: "CAT-ENG-MOUNT-22", quantity: 2, orderStatus: "Ordered", orderId: "PO-88421" },
          { sparePartName: "Vibration Sensor", catalogId: "CAT-VS-09", quantity: 1, orderStatus: "Approved", orderId: null },
        ],
        status: "OPEN",
        createdAt: now,
        updatedAt: now,
      });

      // 6. /inventory/{itemId}
      const inventoryRef = doc(db, "inventory", "inv_vs_09");
      batch.set(inventoryRef, {
        name: "Vibration Sensor",
        category: "Sensors",
        quantity: 14,
        location: "WH-A / Rack 3 / Bin 12",
        catalogId: "CAT-VS-09",
      });

      // 7. /config/vehicleOptions
      const configRef = doc(db, "config", "vehicleOptions");
      batch.set(configRef, {
        availability: ["AVAILABLE", "IN_MAINT", "OUT_OF_SERVICE"],
        platformTypes: ["NAMER", "WOLVERINE", "MERKAVA MK4", "EITAN"]
      });


      await batch.commit();
      alert("Sample data saved to Firestore successfully!");
    } catch (error) {
      console.error("Error saving sample data to Firestore: ", error);
      alert("Failed to save sample data to Firestore.");
    }
  };

  const columns: ColumnDef<Payment>[] = [
    {
      accessorKey: "zain",
      header: "צ'",
      cell: ({ row, table }) => {
        const initialValue = row.getValue("zain") as number;
        const { updateData } = table.options.meta as any;

        const [value, setValue] = React.useState(initialValue);
        const onBlur = () => {
          updateData(row.index, "zain", value);
        };
        
        React.useEffect(() => {
          setValue(initialValue);
        }, [initialValue]);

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
      cell: ({ row, table }) => {
        const initialValue = row.getValue("type") as string;
        const { updateData } = table.options.meta as any;
        
        const [value, setValue] = React.useState(initialValue);
        const onBlur = () => {
          updateData(row.index, "type", value);
        };

        React.useEffect(() => {
          setValue(initialValue);
        }, [initialValue]);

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
      cell: ({ row, table }) => {
        const initialValue = row.getValue("framework") as string;
        const { updateData } = table.options.meta as any;
        
        const [value, setValue] = React.useState(initialValue);
        const onBlur = () => {
          updateData(row.index, "framework", value);
        };

        React.useEffect(() => {
          setValue(initialValue);
        }, [initialValue]);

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
      cell: ({ row, table }) => {
        const initialValue = row.getValue("location") as string;
        const { updateData } = table.options.meta as any;

        const [value, setValue] = React.useState(initialValue);
        const onBlur = () => {
          updateData(row.index, "location", value);
        };

        React.useEffect(() => {
          setValue(initialValue);
        }, [initialValue]);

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
      cell: ({ row, table }) => {
        const initialValue = row.getValue("fitness") as boolean;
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
      cell: ({ row, table }) => {
        const initialValue = row.getValue("notes") as string;
        const { updateData } = table.options.meta as any;
        
        const [value, setValue] = React.useState(initialValue);
        const onBlur = () => {
          updateData(row.index, "notes", value);
        };

        React.useEffect(() => {
          setValue(initialValue);
        }, [initialValue]);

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
