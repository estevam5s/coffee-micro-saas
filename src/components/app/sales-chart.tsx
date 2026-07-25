"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brl } from "@/lib/utils";

export function SalesChart({ data }: { data: { label: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ left: -10, right: 8, top: 4 }}>
        <defs>
          <linearGradient id="cor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a4633a" stopOpacity={0.32} />
            <stop offset="100%" stopColor="#a4633a" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--ink-3)" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "var(--ink-3)" }} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => `R$${v}`} />
        <Tooltip
          contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 13 }}
          formatter={(v: any) => [brl(v), "Faturamento"]} labelStyle={{ color: "var(--ink-2)" }}
        />
        <Area type="monotone" dataKey="value" stroke="#a4633a" strokeWidth={2.5} fill="url(#cor)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
