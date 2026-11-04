"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus } from "@/lib/actions/admin";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  isOrderStatus,
  type OrderStatus,
} from "@/lib/admin-types";

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: number;
  status: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState<OrderStatus>(isOrderStatus(status) ? status : "new");
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={value}
      disabled={pending}
      aria-label="حالة الطلب"
      onChange={(event) => {
        const next = event.target.value;
        if (!isOrderStatus(next)) return;
        setValue(next);
        startTransition(async () => {
          await updateOrderStatus(orderId, next);
          router.refresh();
        });
      }}
      className={`rounded border border-transparent px-2.5 py-1.5 text-xs transition focus:outline-none ${
        pending ? "opacity-60" : ""
      } ${
        value === "cancelled"
          ? "bg-[#f5ded9] text-[#8a3b2c]"
          : value === "new"
            ? "bg-[#f6e7cf] text-[#7a5320]"
            : "bg-[#e3ecdd] text-[#3f5c33]"
      }`}
    >
      {ORDER_STATUSES.map((option) => (
        <option key={option} value={option}>
          {ORDER_STATUS_LABELS[option]}
        </option>
      ))}
    </select>
  );
}
