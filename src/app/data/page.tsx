
"use client";

import { Header } from "@/components/Header";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { doc, setDoc, Timestamp, writeBatch } from "firebase/firestore";


export default function DataPage() {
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

      const userCmdrRef = doc(db, "users", "uid_cmdr_001");
      batch.set(userCmdrRef, {
        personalId: "7654321",
        role: "commander",
        battalionId: "bat-51",
      });

      // 2. /whitelist/{personalId}
      const whitelistRef = doc(db, "whitelist", "1234567");
      batch.set(whitelistRef, {
        role: "technician",
        battalionId: "bat-51",
      });

      // 3. /battalions/{battalionId}
      const battalion51Ref = doc(db, "battalions", "bat-51");
      batch.set(battalion51Ref, {
        name: "גדוד 51",
        location: "South District",
        commanderId: "uid_cmdr_001",
        vehiclesTotal: 120,
        vehiclesAvailable: 93,
      });

      const battalion13Ref = doc(db, "battalions", "bat-13");
      batch.set(battalion13Ref, {
        name: "גדוד 13",
        location: "North District",
        commanderId: "uid_cmdr_002",
        vehiclesTotal: 110,
        vehiclesAvailable: 101,
      });

      const battalion12Ref = doc(db, "battalions", "bat-12");
      batch.set(battalion12Ref, {
        name: "גדוד 12",
        location: "Unknown",
        commanderId: "uid_cmdr_new",
        vehiclesTotal: 0,
        vehiclesAvailable: 0,
      });

      const battalion77Ref = doc(db, "battalions", "bat-77");
      batch.set(battalion77Ref, {
        name: "גדוד 77",
        location: "Unknown",
        commanderId: "uid_cmdr_new",
        vehiclesTotal: 0,
        vehiclesAvailable: 0,
      });

      const battalion631Ref = doc(db, "battalions", "bat-631");
      batch.set(battalion631Ref, {
        name: "גדוד 631",
        location: "Unknown",
        commanderId: "uid_cmdr_new",
        vehiclesTotal: 0,
        vehiclesAvailable: 0,
      });

      const battalion5111Ref = doc(db, "battalions", "bat-5111");
      batch.set(battalion5111Ref, {
        name: "גדסם",
        location: "Unknown",
        commanderId: "uid_cmdr_new",
        vehiclesTotal: 0,
        vehiclesAvailable: 0,
      });

      const battalionBrigadeRef = doc(db, "battalions", "bat-brigade");
      batch.set(battalionBrigadeRef, {
        name: "מפחט",
        location: "Unknown",
        commanderId: "uid_cmdr_new",
        vehiclesTotal: 0,
        vehiclesAvailable: 0,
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
        deployedAt: "צקג 12",
        statusNotes: "Secondary engine vibration; awaiting part approval",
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
        availability: ["כשיר","לא כשיר","כשיר מלחמה"],
        platformTypes: ["נמר","סימן4","סימן4 מלאר","דחפור","באגר","האמר","אושקוש","נגמש","מיוחד","רובוטיקה"],
        bases: ["מגנן 12", "מגנן 13", "מגנן 51", "מגנן 631", "במק", "מגנן 77"],
        areas: ["מרחב לחימה", "שכ", "שטחנו", "נפח", "שיקום"],
        deploymentLocations: ["צקג 12","צקג 13","צקג 51", "צקג 631","צקג 77"],
      });


      await batch.commit();
      alert("Sample data saved to Firestore successfully!");
    } catch (error) {
      console.error("Error saving sample data to Firestore: ", error);
      alert("Failed to save sample data to Firestore.");
    }
  };

  return (
    <>
      <Header />
      <main className="container mx-auto py-10">
        <div className="mb-4 flex justify-end">
            <Button onClick={handleSaveToDb}>עדכן מסד נתונים</Button>
        </div>
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/50 p-12 text-center">
            <h2 className="text-xl font-medium tracking-tight">Data Page</h2>
            <p className="text-muted-foreground">The data table has been removed. Use the button above to seed the database.</p>
        </div>
      </main>
    </>
  );
}
