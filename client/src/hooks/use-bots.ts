import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertBot, type PairingCodeResponse } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useBots() {
  return useQuery({
    queryKey: [api.bots.list.path],
    queryFn: async () => {
      const res = await fetch(api.bots.list.path);
      if (!res.ok) throw new Error("Failed to fetch bots");
      return api.bots.list.responses[200].parse(await res.json());
    },
    // Poll every 5 seconds to update status
    refetchInterval: 5000,
  });
}

export function useCreateBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertBot) => {
      const res = await fetch(api.bots.create.path, {
        method: api.bots.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.bots.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create bot");
      }
      return api.bots.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      toast({
        title: "Success",
        description: "Bot created successfully. You can now pair it.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.bots.delete.path, { id });
      const res = await fetch(url, { method: api.bots.delete.method });
      if (!res.ok) throw new Error("Failed to delete bot");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      toast({
        title: "Deleted",
        description: "Bot has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not delete bot. Please try again.",
        variant: "destructive",
      });
    },
  });
}

export function useGetPairingCode() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.bots.getPairingCode.path, { id });
      const res = await fetch(url);
      
      if (!res.ok) {
        if (res.status === 400 || res.status === 404) {
          // Parse specific API errors if available, fallback to generic
          try {
            const errorData = await res.json();
            throw new Error(errorData.message || "Failed to get code");
          } catch {
            throw new Error("Failed to get pairing code");
          }
        }
        throw new Error("Network error");
      }
      
      return api.bots.getPairingCode.responses[200].parse(await res.json());
    },
    onError: (error) => {
      toast({
        title: "Pairing Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
