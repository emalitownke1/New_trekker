import { Bot } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Smartphone, MoreHorizontal, QrCode } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { useDeleteBot } from "@/hooks/use-bots";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
} from "@/components/ui/alert-dialog";

interface BotCardProps {
  bot: Bot;
  onPair: (bot: Bot) => void;
}

export function BotCard({ bot, onPair }: BotCardProps) {
  const { mutate: deleteBot, isPending: isDeleting } = useDeleteBot();

  const isPairable = bot.status === "offline" || bot.status === "pairing" || bot.status === "disconnected";

  return (
    <Card className="group overflow-hidden rounded-2xl border-border/60 hover:border-border hover:shadow-lg transition-all duration-300 bg-card/50 backdrop-blur-sm">
      <CardHeader className="p-5 pb-3 flex flex-row items-start justify-between space-y-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary border border-primary/10 group-hover:scale-105 transition-transform">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-lg leading-tight">{bot.name}</h3>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{bot.phoneNumber}</p>
          </div>
        </div>
        
        <AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground hover:text-foreground">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xl">
              {isPairable && (
                <DropdownMenuItem onClick={() => onPair(bot)} className="gap-2 cursor-pointer">
                  <QrCode className="w-4 h-4" />
                  Pair Device
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <AlertDialogTrigger asChild>
                <DropdownMenuItem className="text-destructive focus:text-destructive gap-2 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>

          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {bot.name}?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the bot and disconnect any active sessions. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => deleteBot(bot.id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
              >
                {isDeleting ? "Deleting..." : "Delete Bot"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardHeader>
      
      <CardContent className="px-5 py-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="outline" className="rounded-md font-normal bg-background/50">
            {bot.platform}
          </Badge>
        </div>
      </CardContent>

      <CardFooter className="px-5 py-4 pt-2 flex items-center justify-between border-t border-border/30 bg-muted/20 mt-2">
        <StatusBadge status={bot.status} />
        
        {isPairable && (
          <Button 
            size="sm" 
            variant="outline" 
            className="h-8 text-xs gap-1.5 rounded-lg border-primary/20 hover:border-primary/50 hover:bg-primary/5 text-primary hover:text-primary transition-colors"
            onClick={() => onPair(bot)}
          >
            <QrCode className="w-3.5 h-3.5" />
            Link Device
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
