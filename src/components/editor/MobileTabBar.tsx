import { cn } from "@/lib/utils";
import { Layers, Settings, Type } from "lucide-react";

type TabType = "slides" | "edit" | "settings";

interface MobileTabBarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const MobileTabBar = ({ activeTab, onTabChange }: MobileTabBarProps) => {
  const tabs = [
    { id: "slides" as TabType, label: "Slides", icon: Layers },
    { id: "edit" as TabType, label: "Edit", icon: Type },
    { id: "settings" as TabType, label: "Settings", icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-background border-t border-border z-40 flex items-center justify-around px-2 md:hidden">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors",
            activeTab === tab.id
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <tab.icon className="w-5 h-5" />
          <span className="text-xs font-medium">{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

export default MobileTabBar;
