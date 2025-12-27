import { useState } from "react";
import { useBots } from "@/hooks/use-bots";
import { BotCard } from "@/components/BotCard";
import { CreateBotDialog } from "@/components/CreateBotDialog";
import { PairingCodeDialog } from "@/components/PairingCodeDialog";
import { Bot } from "@shared/schema";
import { Bot as BotIcon, RefreshCw, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { data: bots, isLoading, error, refetch, isRefetching } = useBots();
  const [pairingBot, setPairingBot] = useState<{ id: number; name: string } | null>(null);

  const handlePair = (bot: Bot) => {
    setPairingBot({ id: bot.id, name: bot.name });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background/50">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            <BotIcon className="w-6 h-6 text-primary" />
          </div>
          <p className="text-muted-foreground font-medium">Loading your bots...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <h2 className="text-2xl font-bold text-destructive">Something went wrong</h2>
          <p className="text-muted-foreground">{error.message}</p>
          <Button onClick={() => window.location.reload()}>Reload Page</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/50">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Bot Manager
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Create and manage your WhatsApp automation bots from a unified dashboard.
            </p>
          </div>
          <div className="flex items-center gap-3">
             <Button 
               variant="outline" 
               size="icon" 
               onClick={() => refetch()}
               className={`rounded-xl h-11 w-11 ${isRefetching ? "animate-spin" : ""}`}
             >
               <RefreshCw className="w-4 h-4" />
             </Button>
            <CreateBotDialog />
          </div>
        </div>

        {/* Grid Section */}
        {bots && bots.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {bots.map((bot) => (
                <motion.div
                  key={bot.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <BotCard bot={bot} onPair={handlePair} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center border-2 border-dashed border-border/50 rounded-3xl bg-card/30">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-6">
              <Smartphone className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2 font-display">No bots created yet</h3>
            <p className="text-muted-foreground max-w-sm mb-8">
              Get started by creating your first WhatsApp bot. You'll need to link it with your phone number.
            </p>
            <CreateBotDialog />
          </div>
        )}
      </div>

      <PairingCodeDialog 
        botId={pairingBot?.id ?? null} 
        botName={pairingBot?.name ?? ""} 
        onClose={() => setPairingBot(null)} 
      />
    </div>
  );
}
