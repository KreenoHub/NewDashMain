'use client';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { cn } from '@/lib/utils';
import React from 'react';
import Link from 'next/link';

export function Header() {
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6">
      <Link href="/" className="flex items-center gap-2">
        <span className="text-lg font-semibold">עזר אחזקה גולני</span>
      </Link>
      {isClient && (
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>תחילת עבודה</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
                  <li className="row-span-3">
                    <NavigationMenuLink asChild>
                      <a
                        className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-muted/50 to-muted p-6 no-underline outline-none focus:shadow-md"
                        href="/"
                      >
                        <div className="mb-2 mt-4 text-lg font-medium">
                          shadcn/ui
                        </div>
                        <p className="text-sm leading-tight text-muted-foreground">
                          רכיבים מעוצבים להפליא שתוכלו להעתיק ולהדביק לאפליקציות שלכם. נגיש. ניתן להתאמה אישית. קוד פתוח.
                        </p>
                      </a>
                    </NavigationMenuLink>
                  </li>
                  <ListItem href="#" title="מבוא">
                    רכיבים לשימוש חוזר שנבנו באמצעות Radix UI ו-Tailwind CSS.
                  </ListItem>
                  <ListItem href="#" title="התקנה">
                    כיצד להתקין תלויות ולבנות את האפליקציה שלך.
                  </ListItem>
                  <ListItem href="#" title="טיפוגרפיה">
                    סגנונות לכותרות, פסקאות, רשימות... וכו'
                  </ListItem>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger>רכיבים</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                  <ListItem href="#" title="דיאלוג התראה">
                    דיאלוג מודאלי המפריע למשתמש עם תוכן חשוב ומצפה לתגובה.
                  </ListItem>
                  <ListItem href="#" title="כרטיס ריחוף">
                    למשתמשים רואים לתצוגה מקדימה של תוכן זמין מאחורי קישור.
                  </ListItem>
                  <ListItem href="#" title="התקדמות">
                    מציג מחוון המראה את התקדמות השלמת המשימה, בדרך כלל מוצג כסרגל התקדמות.
                  </ListItem>
                  <ListItem href="#" title="אזור גלילה">
                    מפריד חזותית או סמנטית תוכן.
                  </ListItem>
                  <ListItem href="#" title="לשוניות">
                    קבוצה של מקטעי תוכן שכבתיים - הידועים כלוחות לשוניות - המוצגים אחד בכל פעם.
                  </ListItem>
                  <ListItem href="#" title="הסבר קצר">
                    חלונית קופצת המציגה מידע הקשור לרכיב כאשר הרכיב מקבל מיקוד במקלדת או שהעכבר מרחף מעליו.
                  </ListItem>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
                <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href="/veh-availability">זמינות כלים</Link>
                </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                <Link href="/data">נתונים</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      )}
    </header>
  );
}

const ListItem = React.forwardRef<
  React.ElementRef<'a'>,
  React.ComponentPropsWithoutRef<'a'>
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            'block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
            className,
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = 'ListItem';
