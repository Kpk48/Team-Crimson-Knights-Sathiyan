import { useEffect, useState } from "react";
import { Command } from "cmdk";
import {
  Search,
  BrainCircuit,
  Activity,
  Settings,
  Users,
  LogOut,
  Command as CommandIcon,
  Map as MapIcon,
  Database,
  Box,
} from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";

export function CommandCenter() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  // Toggle the menu when ⌘K is pressed
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <AnimatePresence>
      {open && (
        <Command.Dialog
          open={open}
          onOpenChange={setOpen}
          label="Global Command Menu"
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="relative z-50 w-full max-w-2xl"
          >
            <div className="glass rounded-xl shadow-[var(--shadow-glow)] overflow-hidden border border-primary/20">
              <div className="flex items-center border-b border-border px-4 py-3 bg-surface/50">
                <Search className="mr-3 h-5 w-5 text-primary" />
                <Command.Input
                  autoFocus
                  placeholder="Type a command or search..."
                  className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground font-mono text-sm"
                />
                <kbd className="ml-2 rounded-md bg-muted px-2 py-1 text-xs font-mono text-muted-foreground border border-border">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin">
                <Command.Empty className="py-10 text-center text-sm text-muted-foreground">
                  No results found.
                </Command.Empty>

                <Command.Group
                  heading={
                    <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Pages
                    </div>
                  }
                >
                  <Command.Item
                    onSelect={() => runCommand(() => navigate({ to: "/" }))}
                    className="flex cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm hover:bg-primary/20 hover:text-primary aria-selected:bg-primary/20 aria-selected:text-primary transition-colors"
                  >
                    <Activity className="mr-3 h-4 w-4" />
                    Dashboard
                  </Command.Item>
                  <Command.Item
                    onSelect={() => runCommand(() => navigate({ to: "/inventory" }))}
                    className="flex cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm hover:bg-primary/20 hover:text-primary aria-selected:bg-primary/20 aria-selected:text-primary transition-colors"
                  >
                    <Box className="mr-3 h-4 w-4" />
                    Inventory
                  </Command.Item>
                  <Command.Item
                    onSelect={() => runCommand(() => navigate({ to: "/network" }))}
                    className="flex cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm hover:bg-primary/20 hover:text-primary aria-selected:bg-primary/20 aria-selected:text-primary transition-colors"
                  >
                    <MapIcon className="mr-3 h-4 w-4" />
                    Network Map
                  </Command.Item>
                  <Command.Item
                    onSelect={() => runCommand(() => navigate({ to: "/ml-training" }))}
                    className="flex cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm hover:bg-primary/20 hover:text-primary aria-selected:bg-primary/20 aria-selected:text-primary transition-colors"
                  >
                    <BrainCircuit className="mr-3 h-4 w-4" />
                    Machine Learning
                  </Command.Item>
                </Command.Group>

                <Command.Group
                  heading={
                    <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-4">
                      System
                    </div>
                  }
                >
                  <Command.Item
                    onSelect={() => runCommand(() => {})}
                    className="flex cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm hover:bg-primary/20 hover:text-primary aria-selected:bg-primary/20 aria-selected:text-primary transition-colors"
                  >
                    <Settings className="mr-3 h-4 w-4" />
                    Settings
                  </Command.Item>
                  <Command.Item
                    onSelect={() => runCommand(() => navigate({ to: "/login" }))}
                    className="flex cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm hover:bg-destructive/20 hover:text-destructive aria-selected:bg-destructive/20 aria-selected:text-destructive transition-colors"
                  >
                    <LogOut className="mr-3 h-4 w-4" />
                    Sign Out
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </div>
          </motion.div>
        </Command.Dialog>
      )}
    </AnimatePresence>
  );
}
