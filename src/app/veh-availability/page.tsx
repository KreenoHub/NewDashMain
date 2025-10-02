
"use client";

import { Header } from "@/components/Header";
import { DataTable } from "@/components/ui/NiceTable";
import { type ColumnDef } from "@tanstack/react-table";
import * as React from "react";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, addDoc, serverTimestamp, doc, getDoc } from "firebase/firestore";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Vehicle = {
  id: string;
  serialId: string;
  platformType: string;
  battalionId: string;
  availability: "AVAILABLE" | "IN_MAINT" | "OUT_OF_SERVICE";
  location: { base: string; area: string };
  unitDeployment: string;
  statusNotes: string;
  healthScore: number;
  lastUpdatedAt: any; // Firestore timestamp
  archived: boolean;
};

type Battalion = {
    id: string;
    name: string;
};

// Custom hook for Firestore collection subscription
function useCollection<T>(collectionName: string) {
    const [data, setData] = React.useState<T[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<Error | null>(null);
  
    React.useEffect(() => {
      const q = query(collection(db, collectionName));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const items: T[] = [];
        querySnapshot.forEach((doc) => {
          items.push({ id: doc.id, ...doc.data() } as T);
        });
        setData(items);
        setLoading(false);
      }, (err) => {
        setError(err);
        setLoading(false);
        console.error("Error fetching collection: ", err);
      });
  
      return () => unsubscribe();
    }, [collectionName]);
  
    return { data, loading, error };
}

type VehicleOptions = {
    availability: string[];
    platformTypes: string[];
    bases: string[];
    areas: string[];
};

// Custom hook to fetch config options from Firestore
function useConfigOptions(docPath: string) {
    const [options, setOptions] = React.useState<Partial<VehicleOptions>>({});
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<Error | null>(null);

    React.useEffect(() => {
        const fetchOptions = async () => {
            try {
                const docRef = doc(db, docPath);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setOptions(docSnap.data() as VehicleOptions);
                } else {
                    console.log("No such document!");
                }
            } catch (err) {
                setError(err instanceof Error ? err : new Error("An unknown error occurred"));
                console.error("Error fetching config options: ", err);
            } finally {
                setLoading(false);
            }
        };

        fetchOptions();
    }, [docPath]);

    return { options, loading, error };
}


function CreateVehicleDialog({ onVehicleCreated }: { onVehicleCreated: () => void }) {
    const [isOpen, setIsOpen] = React.useState(false);
    const { options: vehicleOptions, loading: optionsLoading, error: optionsError } = useConfigOptions("config/vehicleOptions");
    const { data: battalions, loading: battalionsLoading, error: battalionsError } = useCollection<Battalion>("battalions");
    
    const [formData, setFormData] = React.useState({
        serialId: "",
        platformType: "",
        battalionId: "",
        availability: "AVAILABLE" as Vehicle['availability'],
        base: "",
        area: "",
        unitDeployment: "",
        statusNotes: "",
        healthScore: "100",
    });

    React.useEffect(() => {
        if (!optionsLoading && vehicleOptions.platformTypes && vehicleOptions.platformTypes.length > 0 && !formData.platformType) {
            setFormData(prev => ({ ...prev, platformType: vehicleOptions.platformTypes[0] }));
        }
        if (!optionsLoading && vehicleOptions.availability && vehicleOptions.availability.length > 0 && !formData.availability) {
            setFormData(prev => ({ ...prev, availability: vehicleOptions.availability[0] as Vehicle['availability'] }));
        }
        if (!optionsLoading && vehicleOptions.bases && vehicleOptions.bases.length > 0 && !formData.base) {
            setFormData(prev => ({ ...prev, base: vehicleOptions.bases[0] }));
        }
        if (!optionsLoading && vehicleOptions.areas && vehicleOptions.areas.length > 0 && !formData.area) {
            setFormData(prev => ({ ...prev, area: vehicleOptions.areas[0] }));
        }
        if (!battalionsLoading && battalions.length > 0 && !formData.battalionId) {
            setFormData(prev => ({...prev, battalionId: battalions[0].id }))
        }

    }, [vehicleOptions, battalions, optionsLoading, battalionsLoading, formData.platformType, formData.availability, formData.base, formData.area, formData.battalionId]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };
    

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        try {
            await addDoc(collection(db, "vehicles"), {
                ...formData,
                healthScore: Number(formData.healthScore),
                location: { base: formData.base, area: formData.area },
                archived: false,
                lastUpdatedAt: serverTimestamp(),
            });
            console.log("Vehicle created successfully!");
            setIsOpen(false);
            onVehicleCreated();
        } catch (error) {
            console.error("Error creating vehicle: ", error);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button>צור רכב חדש</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl" dir="rtl">
                <DialogHeader>
                    <DialogTitle>צור רכב חדש</DialogTitle>
                    <DialogDescription>מלא את פרטי הרכב החדש.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="serialId" className="text-right">מספר סריאלי</Label>
                        <Input id="serialId" name="serialId" value={formData.serialId} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="platformType" className="text-right">סוג פלטפורמה</Label>
                        <Select name="platformType" value={formData.platformType} onValueChange={(value) => handleSelectChange("platformType", value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="בחר סוג פלטפורמה" />
                            </SelectTrigger>
                            <SelectContent>
                                {optionsLoading ? (
                                    <SelectItem value="loading" disabled>טוען...</SelectItem>
                                ) : (
                                    vehicleOptions.platformTypes?.map(type => (
                                        <SelectItem key={type} value={type}>{type}</SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="battalionId" className="text-right">גדוד</Label>
                        <Select name="battalionId" value={formData.battalionId} onValueChange={(value) => handleSelectChange("battalionId", value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="בחר גדוד" />
                            </SelectTrigger>
                            <SelectContent>
                                {battalionsLoading ? (
                                    <SelectItem value="loading" disabled>טוען...</SelectItem>
                                ) : (
                                    battalions.map(b => (
                                        <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="availability" className="text-right">זמינות</Label>
                        <Select name="availability" value={formData.availability} onValueChange={(value) => handleSelectChange("availability", value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="בחר זמינות" />
                            </SelectTrigger>
                            <SelectContent>
                               {optionsLoading ? (
                                    <SelectItem value="loading" disabled>טוען...</SelectItem>
                                ) : (
                                     vehicleOptions.availability?.map(status => (
                                        <SelectItem key={status} value={status}>{status}</SelectItem>
                                     ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="base" className="text-right">בסיס</Label>
                        <Select name="base" value={formData.base} onValueChange={(value) => handleSelectChange("base", value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="בחר בסיס" />
                            </SelectTrigger>
                            <SelectContent>
                                {optionsLoading ? (
                                    <SelectItem value="loading" disabled>טוען...</SelectItem>
                                ) : (
                                     vehicleOptions.bases?.map(base => (
                                        <SelectItem key={base} value={base}>{base}</SelectItem>
                                     ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="area" className="text-right">אזור</Label>
                        <Select name="area" value={formData.area} onValueChange={(value) => handleSelectChange("area", value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="בחר אזור" />
                            </SelectTrigger>
                            <SelectContent>
                                {optionsLoading ? (
                                    <SelectItem value="loading" disabled>טוען...</SelectItem>
                                ) : (
                                     vehicleOptions.areas?.map(area => (
                                        <SelectItem key={area} value={area}>{area}</SelectItem>
                                     ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="unitDeployment" className="text-right">פריסת יחידה</Label>
                        <Input id="unitDeployment" name="unitDeployment" value={formData.unitDeployment} onChange={handleChange} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="healthScore" className="text-right">ציון בריאות</Label>
                        <Input id="healthScore" name="healthScore" type="number" value={formData.healthScore} onChange={handleChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="statusNotes" className="text-right">הערות סטטוס</Label>
                        <Textarea id="statusNotes" name="statusNotes" value={formData.statusNotes} onChange={handleChange} className="col-span-3" />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline" type="button">ביטול</Button>
                        </DialogClose>
                        <Button type="submit">שמור רכב</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function VehAvailabilityPage() {
    const { data: vehicles, loading, error } = useCollection<Vehicle>("vehicles");

    const columns: ColumnDef<Vehicle>[] = [
        { accessorKey: "serialId", header: "צ'" },
        { accessorKey: "platformType", header: "סוג פלטפורמה" },
        { accessorKey: "battalionId", header: "גדוד" },
        { 
            accessorKey: "availability", 
            header: "זמינות",
            cell: ({ row }) => {
                const availability = row.getValue("availability") as string;
                const availabilityMap = {
                    "AVAILABLE": "זמין",
                    "IN_MAINT": "בתחזוקה",
                    "OUT_OF_SERVICE": "לא שמיש"
                }
                return <span>{availabilityMap[availability as keyof typeof availabilityMap] || availability}</span>
            }
        },
        { 
            accessorKey: "location", 
            header: "מיקום",
            cell: ({ row }) => {
                const location = row.getValue("location") as { base: string, area: string };
                return <span>{location.base}, {location.area}</span>
            }
        },
        { accessorKey: "unitDeployment", header: "פריסת יחידה" },
        { accessorKey: "healthScore", header: "ציון בריאות" },
        { 
            accessorKey: "lastUpdatedAt", 
            header: "עדכון אחרון",
            cell: ({ row }) => {
                const timestamp = row.getValue("lastUpdatedAt") as any;
                return <span>{timestamp?.toDate().toLocaleString() || 'N/A'}</span>
            }
        },
    ];

    if (loading) {
        return (
            <>
                <Header />
                <main className="container mx-auto py-10">
                    <div>טוען...</div>
                </main>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Header />
                <main className="container mx-auto py-10">
                    <div>שגיאה בטעינת הנתונים: {error.message}</div>
                </main>
            </>
        );
    }

    return (
        <>
            <Header />
            <main className="container mx-auto py-10">
                <div className="mb-4 flex justify-between">
                    <h1 className="text-2xl font-bold">זמינות כלים</h1>
                    <CreateVehicleDialog onVehicleCreated={() => console.log('refresh maybe?')} />
                </div>
                <DataTable columns={columns} data={vehicles} dir="rtl" searchableColumns={["serialId", "platformType", "battalionId"]} />
            </main>
        </>
    );
}

    