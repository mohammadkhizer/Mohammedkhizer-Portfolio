"use client";

import * as React from "react";
import Link from "next/link";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-warning";
import { HowIWorkSchema } from "@/lib/validations/cms";
import {
  Loader2,
  Plus,
  Trash2,
  ExternalLink,
  Save,
  ListOrdered,
  ArrowUp,
  ArrowDown,
  GripVertical,
} from "lucide-react";

type HowIWorkFormValues = z.infer<typeof HowIWorkSchema>;

export default function HowIWorkAdmin() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);

  const form = useForm<HowIWorkFormValues>({
    resolver: zodResolver(HowIWorkSchema),
    defaultValues: {
      steps: [],
      communicationLine: "",
      isPublished: true,
    },
  });

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "steps",
  });

  const { isDirty, isSubmitting, errors } = form.formState;
  useUnsavedChangesWarning(isDirty);

  React.useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/admin/cms/how-i-work");
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load How I Work");
        }
        const d = json.data;
        form.reset({
          steps: Array.isArray(d.steps)
            ? d.steps.map((s: any, idx: number) => ({
                stepNumber: s.stepNumber || String(idx + 1).padStart(2, "0"),
                title: s.title || "",
                description: s.description || "",
                order: s.order ?? idx + 1,
                isPublished: s.isPublished !== false,
              }))
            : [],
          communicationLine: d.communicationLine || "",
          isPublished: d.isPublished !== false,
        });
      } catch (err: any) {
        toast({
          variant: "destructive",
          title: "Failed to load How I Work",
          description: err.message,
        });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [form, toast]);

  const handleMove = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= fields.length || fromIdx === toIdx) return;
    move(fromIdx, toIdx);
    const current = form.getValues("steps");
    current.forEach((_, i) => form.setValue(`steps.${i}.order`, i + 1, { shouldDirty: true }));
  };

  const onSubmit = async (values: HowIWorkFormValues) => {
    try {
      const payload = {
        ...values,
        steps: values.steps.map((s, idx) => ({
          ...s,
          stepNumber: s.stepNumber || String(idx + 1).padStart(2, "0"),
          order: idx + 1,
        })),
      };
      const res = await fetch("/api/admin/cms/how-i-work", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save How I Work");
      }
      form.reset(payload);
      toast({
        title: "Process Steps Saved",
        description: "How I Work section has been updated and revalidated.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: err.message || "Failed to save How I Work.",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ListOrdered className="w-6 h-6 text-primary" />
            How I Work (Process)
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Drag to reorder process steps, toggle visibility, and update your communication guarantee.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isDirty && <span className="text-xs font-medium text-amber-500">Unsaved changes</span>}
          <Button variant="outline" size="sm" asChild className="gap-1.5 border-border">
            <Link href="/#process" target="_blank">
              <ExternalLink className="w-4 h-4" />
              Live Preview
            </Link>
          </Button>
          <Button
            onClick={form.handleSubmit(onSubmit)}
            disabled={isSubmitting}
            size="sm"
            className="gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Process Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="communicationLine">Communication &amp; Guarantee Line</Label>
              <Input id="communicationLine" {...form.register("communicationLine")} />
              {errors.communicationLine && (
                <p className="text-xs text-destructive">{errors.communicationLine.message}</p>
              )}
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/60 p-4 bg-secondary/10">
              <div>
                <Label htmlFor="isPublished" className="text-sm font-medium">Published on Home Page</Label>
                <p className="text-xs text-muted-foreground">Control visibility of the entire process section.</p>
              </div>
              <Switch
                id="isPublished"
                checked={form.watch("isPublished")}
                onCheckedChange={(v) => form.setValue("isPublished", v, { shouldDirty: true })}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Process Steps</CardTitle>
              <CardDescription>Drag the grip handle or use arrows to reorder.</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({
                  stepNumber: String(fields.length + 1).padStart(2, "0"),
                  title: "New Process Step",
                  description: "Describe what happens during this step.",
                  order: fields.length + 1,
                  isPublished: true,
                })
              }
              className="gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Step
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.length === 0 ? (
              <div className="text-center py-10 text-sm text-muted-foreground border border-dashed rounded-xl">
                No process steps yet. Click &ldquo;Add Step&rdquo; to create one.
              </div>
            ) : (
              fields.map((field, index) => (
                <div
                  key={field.id}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== index) {
                      handleMove(dragIndex, index);
                    }
                    setDragIndex(null);
                  }}
                  className="p-4 rounded-xl border border-border/60 bg-secondary/10 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                      <span className="text-xs font-bold uppercase tracking-wider text-primary">
                        Step {index + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={form.watch(`steps.${index}.isPublished`) !== false}
                        onCheckedChange={(v) =>
                          form.setValue(`steps.${index}.isPublished`, v, { shouldDirty: true })
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={index === 0}
                        onClick={() => handleMove(index, index - 1)}
                      >
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={index === fields.length - 1}
                        onClick={() => handleMove(index, index + 1)}
                      >
                        <ArrowDown className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={fields.length <= 1}
                        onClick={() => remove(index)}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                      <Label className="text-xs">Number</Label>
                      <Input {...form.register(`steps.${index}.stepNumber`)} />
                    </div>
                    <div className="sm:col-span-10 space-y-1">
                      <Label className="text-xs">Title</Label>
                      <Input {...form.register(`steps.${index}.title`)} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Description</Label>
                    <Textarea rows={2} {...form.register(`steps.${index}.description`)} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
