import { useState, useEffect, useCallback } from "react";
import { nexusApi } from "../../api_services/nexus/NexusAPIService";
import type { NexusDto } from "../../models/nexus/NexusDto";

export function useEntities(userId?: number) {
  const [items, setItems]     = useState<NexusDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = userId
        ? await nexusApi.getByUserId(userId)
        : await nexusApi.getAll();
      if (res.success) {
        const data = res.data;
        setItems(Array.isArray(data) ? data : (data as { items?: NexusDto[] })?.items ?? []);
      } else {
        setError(res.message);
      }
    } catch {
      setError("Failed to load items");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  return { items, loading, error, reload: load };
}
