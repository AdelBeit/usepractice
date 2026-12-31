import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Page from "./page";

describe("restaurant bill page", () => {
   it("shows the guest name on each item", async () => {
      render(<Page />);
      const items = await screen.findAllByRole("heading", { level: 3 });
      // Every row shows its guest as "Avery (owes $12.00)".
      await waitFor(() => expect(screen.getAllByText(/^\w+ \(owes \$/)).toHaveLength(items.length));
      expect(screen.queryByText("Guest unavailable")).toBeNull();
   });

   it("marks an item as paid", async () => {
      render(<Page />);
      const [markPaid] = await screen.findAllByRole("button", { name: "Mark paid" });
      const unpaid = screen.getAllByText("Unpaid").length;

      await userEvent.click(markPaid);

      await waitFor(() => expect(screen.getAllByText("Unpaid")).toHaveLength(unpaid - 1));
      // The page updates before the server answers, so check that the payment was saved too.
      await waitFor(async () => {
         const items: { paid: boolean }[] = await (await fetch("/api/items")).json();
         expect(items.filter((item) => !item.paid)).toHaveLength(unpaid - 1);
      });
   });
});
