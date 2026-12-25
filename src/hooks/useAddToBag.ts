import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import type { Product } from "@/types";
import { useBag } from "./useBag";

export function useAddToBag() {
  const { counts, setCount, isSaving } = useBag();
  const navigate = useNavigate();

  async function addToBag(product: Product, quantity = 1) {
    const current = counts[product.id] ?? 0;
    // The API accepts any quantity, so stock has to be enforced here.
    const next = Math.min(current + quantity, product.stock);
    if (next === current) {
      toast.info("You have all of our stock in your bag", {
        description: product.title,
      });
      return;
    }
    if (await setCount(product.id, next)) {
      toast.success("Added to bag", {
        description: product.title,
        action: {
          label: "View bag",
          onClick: () => void navigate({ to: "/cart" }),
        },
      });
    }
  }

  return { addToBag, isAdding: isSaving };
}
