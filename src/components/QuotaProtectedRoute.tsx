import { ReactNode, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuota } from "@/hooks/useQuota";
import { Loader2 } from "lucide-react";
import UpgradePaywallModal from "./UpgradePaywallModal";

interface QuotaProtectedRouteProps {
  children: ReactNode;
}

const QuotaProtectedRoute = ({ children }: QuotaProtectedRouteProps) => {
  const navigate = useNavigate();
  const { isAtLimit, loading } = useQuota();
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    if (!loading && isAtLimit) {
      setShowPaywall(true);
    }
  }, [isAtLimit, loading]);

  const handlePaywallClose = () => {
    setShowPaywall(false);
    navigate("/dashboard");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Checking quota...</p>
        </div>
      </div>
    );
  }

  if (isAtLimit) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <UpgradePaywallModal
          open={showPaywall}
          onOpenChange={setShowPaywall}
          onClose={handlePaywallClose}
        />
      </div>
    );
  }

  return <>{children}</>;
};

export default QuotaProtectedRoute;
