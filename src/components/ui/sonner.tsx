"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();
  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:bg-surface group-[.toaster]:text-ink group-[.toaster]:border-border group-[.toaster]:shadow-lift group-[.toaster]:rounded-lg",
          description: "group-[.toast]:text-ink-2",
          actionButton: "group-[.toast]:bg-caramel group-[.toast]:text-white",
          cancelButton: "group-[.toast]:bg-surface-2 group-[.toast]:text-ink-2",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
