import KambazProvider from "./store/Provider";
import Session from "./Session";
import KambazNavigation from "./KambazNavigation";

export default function KambazLayout({ children }: { children: React.ReactNode }) {
  return (
    <KambazProvider>
      <Session>
        <div id="wd-kambaz" className="flex min-h-screen">
          <KambazNavigation />
          <div className="flex-1 p-6 overflow-auto">{children}</div>
        </div>
      </Session>
    </KambazProvider>
  );
}
