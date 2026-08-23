import { useTrafficAttribution } from "@/hooks/useTrafficAttribution";

/** Mounts the traffic attribution tracker. Renders nothing. */
const TrafficAttributionProvider = () => {
  useTrafficAttribution();
  return null;
};

export default TrafficAttributionProvider;
