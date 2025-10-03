
"use client";

import { Header } from "@/components/Header";
import { DataTable } from "@/components/ui/NiceTable";
import { type ColumnDef } from "@tanstack/react-table";
import * as React from "react";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, doc, getDoc, updateDoc, setDoc, serverTimestamp, deleteDoc } from "firebase/firestore";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Trash2 } from "lucide-react";

type Vehicle = {
  id: string;
  serialId: string;
  platformType: string;
  battalionId: string;
  availability: "כשיר" | "לא כשיר" | "כשיר מלחמה";
  location: { base: string; area: string };
  deployedAt: string;
  statusNotes: string;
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
    deploymentLocations: string[];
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


function CreateVehicleDialog({ onVehicleCreated, battalions, vehicleOptions }: { onVehicleCreated: () => void, battalions: Battalion[], vehicleOptions: Partial<VehicleOptions> }) {
    const [isOpen, setIsOpen] = React.useState(false);
    
    const [formData, setFormData] = React.useState({
        serialId: "",
        platformType: "",
        battalionId: "",
        availability: "כשיר" as Vehicle['availability'],
        base: "",
        area: "",
        deployedAt: "",
        statusNotes: "",
    });

    React.useEffect(() => {
        if (vehicleOptions.platformTypes && vehicleOptions.platformTypes.length > 0 && !formData.platformType) {
            setFormData(prev => ({ ...prev, platformType: vehicleOptions.platformTypes![0] }));
        }
        if (vehicleOptions.availability && vehicleOptions.availability.length > 0 && !formData.availability) {
            setFormData(prev => ({ ...prev, availability: vehicleOptions.availability![0] as Vehicle['availability'] }));
        }
        if (vehicleOptions.bases && vehicleOptions.bases.length > 0 && !formData.base) {
            setFormData(prev => ({ ...prev, base: vehicleOptions.bases![0] }));
        }
        if (vehicleOptions.areas && vehicleOptions.areas.length > 0 && !formData.area) {
            setFormData(prev => ({ ...prev, area: vehicleOptions.areas![0] }));
        }
        if (vehicleOptions.deploymentLocations && vehicleOptions.deploymentLocations.length > 0 && !formData.deployedAt) {
            setFormData(prev => ({ ...prev, deployedAt: vehicleOptions.deploymentLocations![0] }));
        }
        if (battalions.length > 0 && !formData.battalionId) {
            setFormData(prev => ({...prev, battalionId: battalions[0].id }))
        }

    }, [vehicleOptions, battalions]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };
    

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!formData.serialId) {
            alert("Serial ID is required.");
            return;
        }
        try {
            const vehicleRef = doc(db, "vehicles", formData.serialId);
            await setDoc(vehicleRef, {
                serialId: formData.serialId,
                platformType: formData.platformType,
                battalionId: formData.battalionId,
                availability: formData.availability,
                location: { base: formData.base, area: formData.area },
                deployedAt: formData.deployedAt,
                statusNotes: formData.statusNotes,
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
                                { !vehicleOptions.platformTypes ? (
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
                                { battalions.length === 0 ? (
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
                               { !vehicleOptions.availability ? (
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
                                { !vehicleOptions.bases ? (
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
                                { !vehicleOptions.areas ? (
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
                        <Label htmlFor="deployedAt" className="text-right">פרוס ב</Label>
                        <Select name="deployedAt" value={formData.deployedAt} onValueChange={(value) => handleSelectChange("deployedAt", value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="בחר מיקום פריסה" />
                            </SelectTrigger>
                            <SelectContent>
                                { !vehicleOptions.deploymentLocations ? (
                                    <SelectItem value="loading" disabled>טוען...</SelectItem>
                                ) : (
                                     vehicleOptions.deploymentLocations?.map(loc => (
                                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                                     ))
                                )}
                            </SelectContent>
                        </Select>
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
    const { data: vehicles, loading: vehiclesLoading, error: vehiclesError } = useCollection<Vehicle>("vehicles");
    const { data: battalions, loading: battalionsLoading, error: battalionsError } = useCollection<Battalion>("battalions");
    const { options: vehicleOptions, loading: optionsLoading, error: optionsError } = useConfigOptions("config/vehicleOptions");

    const updateVehicleData = async (vehicleId: string, field: string, value: any) => {
        const vehicleRef = doc(db, "vehicles", vehicleId);
        try {
            const updatePayload: { [key: string]: any } = {
                lastUpdatedAt: serverTimestamp()
            };

            // If a location field is updated, we need to send the whole location object
            if (field.startsWith('location.')) {
                const vehicle = vehicles.find(v => v.id === vehicleId);
                if (vehicle) {
                    const fieldName = field.split('.')[1];
                    const newLocation = { ...vehicle.location, [fieldName]: value };
                    updatePayload['location'] = newLocation;
                }
            } else {
                 updatePayload[field] = value;
            }
            await updateDoc(vehicleRef, updatePayload);
        } catch (error) {
            console.error("Error updating vehicle:", error);
        }
    };

    const deleteVehicle = async (vehicleId: string) => {
        const vehicleRef = doc(db, "vehicles", vehicleId);
        try {
            await deleteDoc(vehicleRef);
            console.log("Vehicle deleted successfully");
        } catch (error) {
            console.error("Error deleting vehicle:", error);
        }
    };


    const columns = React.useMemo<ColumnDef<Vehicle>[]>(() => [
        { accessorKey: "serialId", header: "צ'" },
        { accessorKey: "platformType", header: "סוג פלטפורמה" },
        { 
            accessorKey: "battalionId", 
            header: "גדוד",
            cell: ({ row }) => {
                const battalionId = row.getValue("battalionId") as string;
                const battalion = battalions.find((b: Battalion) => b.id === battalionId);
                return <span>{battalion?.name || battalionId}</span>
            }
        },
        { 
            accessorKey: "availability", 
            header: "זמינות",
            cell: ({ row, table }) => {
                const availability = row.getValue("availability") as string;
                const options = (table.options.meta as any)?.vehicleOptions?.availability || [];
                return (
                     <Select
                        value={availability}
                        onValueChange={(newValue) => (table.options.meta as any)?.updateData(row.original.id, 'availability', newValue)}
                    >
                        <SelectTrigger className="w-[120px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map((opt: string) => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                        </SelectContent>
                    </Select>
                )
            }
        },
        { 
            accessorKey: "location.base", 
            header: "בסיס",
            cell: ({ row, table }) => {
                const location = row.original.location;
                const options = (table.options.meta as any)?.vehicleOptions?.bases || [];
                return (
                     <Select
                        value={location.base}
                        onValueChange={(newValue) => (table.options.meta as any)?.updateData(row.original.id, 'location.base', newValue)}
                    >
                        <SelectTrigger className="w-[140px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                             {options.map((opt: string) => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                        </SelectContent>
                    </Select>
                )
            }
        },
        { 
            accessorKey: "location.area", 
            header: "אזור",
            cell: ({ row, table }) => {
                const location = row.original.location;
                const options = (table.options.meta as any)?.vehicleOptions?.areas || [];
                return (
                     <Select
                        value={location.area}
                        onValueChange={(newValue) => (table.options.meta as any)?.updateData(row.original.id, 'location.area', newValue)}
                    >
                        <SelectTrigger className="w-[140px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map((opt: string) => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                        </SelectContent>
                    </Select>
                )
            }
        },
        { 
            accessorKey: "deployedAt", 
            header: "פרוס ב",
            cell: ({ row, table }) => {
                const deployedAt = row.original.deployedAt;
                const options = (table.options.meta as any)?.vehicleOptions?.deploymentLocations || [];
                return (
                     <Select
                        value={deployedAt}
                        onValueChange={(newValue) => (table.options.meta as any)?.updateData(row.original.id, 'deployedAt', newValue)}
                    >
                        <SelectTrigger className="w-[140px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map((opt: string) => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                        </SelectContent>
                    </Select>
                )
            }
        },
        { 
            accessorKey: "lastUpdatedAt", 
            header: "עדכון אחרון",
            cell: ({ row }) => {
                const timestamp = row.getValue("lastUpdatedAt") as any;
                return <span>{timestamp?.toDate().toLocaleString() || 'N/A'}</span>
            }
        },
        {
            id: 'actions',
            header: "פעולות",
            cell: ({ row, table }) => {
                const vehicle = row.original;
                return (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent dir="rtl">
                            <AlertDialogHeader>
                                <AlertDialogTitle>האם אתה בטוח?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    לא ניתן לבטל פעולה זו. הדבר ימחק לצמיתות את הרכב
                                    וכל הנתונים המשויכים אליו.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>ביטול</AlertDialogCancel>
                                <AlertDialogAction onClick={() => (table.options.meta as any)?.deleteVehicle(vehicle.id)}>
                                    מחק
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )
            }
        }
    ], [battalions, vehicleOptions]);

    const loading = vehiclesLoading || battalionsLoading || optionsLoading;
    const error = vehiclesError || battalionsError || optionsError;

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
                    <CreateVehicleDialog 
                        onVehicleCreated={() => console.log('refresh maybe?')} 
                        battalions={battalions} 
                        vehicleOptions={vehicleOptions} 
                    />
                </div>
                <DataTable 
                    columns={columns} 
                    data={vehicles} 
                    dir="rtl" 
                    searchableColumns={["serialId", "platformType", "battalionId"]} 
                    meta={{ 
                        updateData: updateVehicleData,
                        deleteVehicle: deleteVehicle,
                        battalions,
                        vehicleOptions 
                    }}
                />
            </main>
        </>
    );
}
