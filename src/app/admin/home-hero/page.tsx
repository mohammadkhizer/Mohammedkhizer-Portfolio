"use client";

import * as React from "react";
import Link from "next/link";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-warning";
import { HomeHeroSchema } from "@/lib/validations/cms";
import { Loader2, Plus, Trash2, ExternalLink, Save, Sparkles } from "lucide-react";

type HomeHeroFormValues = z.infer<typeof HomeHeroSchema>;

export default function HomeHeroAdmin() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);

  const form = useForm<HomeHeroFormValues>({
    resolver: zodResolver(HomeHeroSchema),
    defaultValues: {
      tagline: "",
      subtitle: "",
      primaryButtonText: "",
      primaryButtonUrl: "",
      secondaryButtonText: "",
      secondaryButtonUrl: "",
      cvDownloadUrl: "",
      stats: [{ label: "Post-launch Support", value: "30 Days", visible: true }],
      isPublished: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "stats",
  });

  const { isDirty, isSubmitting, errors } = form.formState;
  useUnsavedChangesWarning(isDirty);

  React.useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/admin/cms/home-hero");
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load Home Hero");
        }
        const d = json.data;
        form.reset({
          tagline: d.tagline || "",
          subtitle: d.subtitle || "",
          primaryButtonText: d.primaryButtonText || "",
          primaryButtonUrl: d.primaryButtonUrl || "",
          secondaryButtonText: d.secondaryButtonText || "",
          secondaryButtonUrl: d.secondaryButtonUrl || "",
          cvDownloadUrl: d.cvDownloadUrl || "",
          stats: Array.isArray(d.stats) && d.stats.length
            ? d.stats.map((s: any) => ({
                label: s.label || "",
                value: s.value || "",
                visible: s.visible !== false,
              }))
            : [{ label: "Post-launch Support", value: "30 Days", visible: true }],
          isPublished: d.isPublished !== false,
        });
      } catch (err: any) {
        toast({
          variant: "destructive",
          title: "Failed to load hero content",
          description: err.message,
        });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [form, toast]);

  const onSubmit = async (values: HomeHeroFormValues) => {
    try {
      const res = await fetch("/api/admin/cms/home-hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save Home Hero");
      }
      form.reset(values);
      toast({
        title: "Home Hero Updated",
        description: "Public home page has been revalidated with updated content.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: err.message || "Failed to save Home Hero.",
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
            <Sparkles className="w-6 h-6 text-primary" />
            Home Hero Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage the primary hero banner, action buttons, CV link, and key metrics row.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isDirty && (
            <span className="text-xs font-medium text-amber-500">Unsaved changes</span>
          )}
          <Button variant="outline" size="sm" asChild className="gap-1.5 border-border">
            <Link href="/" target="_blank">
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
            <CardTitle className="text-lg">Headline &amp; Messaging</CardTitle>
            <CardDescription>Displayed at the top of the home page.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tagline">Eyebrow Tagline</Label>
              <Input id="tagline" {...form.register("tagline")} placeholder="Welcome to my space" />
              {errors.tagline && <p className="text-xs text-destructive">{errors.tagline.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="subtitle">Subtitle / Role</Label>
              <Input id="subtitle" {...form.register("subtitle")} placeholder="Full-Stack Web & Mobile Developer" />
              {errors.subtitle && <p className="text-xs text-destructive">{errors.subtitle.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cvDownloadUrl">CV Download Link (Optional)</Label>
              <Input id="cvDownloadUrl" {...form.register("cvDownloadUrl")} placeholder="https://..." />
              {errors.cvDownloadUrl && <p className="text-xs text-destructive">{errors.cvDownloadUrl.message}</p>}
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border/60 p-4 bg-secondary/10">
              <div>
                <Label htmlFor="isPublished" className="text-sm font-medium">Published on Home Page</Label>
                <p className="text-xs text-muted-foreground">When disabled, public site falls back to static defaults.</p>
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
          <CardHeader>
            <CardTitle className="text-lg">Call-to-Action Buttons</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="primaryButtonText">Primary Button Label</Label>
              <Input id="primaryButtonText" {...form.register("primaryButtonText")} />
              {errors.primaryButtonText && <p className="text-xs text-destructive">{errors.primaryButtonText.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryButtonUrl">Primary Button Link</Label>
              <Input id="primaryButtonUrl" {...form.register("primaryButtonUrl")} />
              {errors.primaryButtonUrl && <p className="text-xs text-destructive">{errors.primaryButtonUrl.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="secondaryButtonText">Secondary Button Label</Label>
              <Input id="secondaryButtonText" {...form.register("secondaryButtonText")} />
              {errors.secondaryButtonText && <p className="text-xs text-destructive">{errors.secondaryButtonText.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="secondaryButtonUrl">Secondary Button Link</Label>
              <Input id="secondaryButtonUrl" {...form.register("secondaryButtonUrl")} />
              {errors.secondaryButtonUrl && <p className="text-xs text-destructive">{errors.secondaryButtonUrl.message}</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Metrics / Stats Row</CardTitle>
              <CardDescription>Toggle visibility or edit labels and values.</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ label: "Metric Label", value: "10+", visible: true })}
              className="gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Stat
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-xl border border-border/50 bg-secondary/10">
                <div className="sm:col-span-4 space-y-1">
                  <Label className="text-xs">Value</Label>
                  <Input {...form.register(`stats.${index}.value`)} placeholder="30 Days" />
                </div>
                <div className="sm:col-span-5 space-y-1">
                  <Label className="text-xs">Label</Label>
                  <Input {...form.register(`stats.${index}.label`)} placeholder="Post-launch Support" />
                </div>
                <div className="sm:col-span-2 flex items-center gap-2 pt-5">
                  <Switch
                    checked={form.watch(`stats.${index}.visible`) !== false}
                    onCheckedChange={(v) => form.setValue(`stats.${index}.visible`, v, { shouldDirty: true })}
                  />
                  <span className="text-xs text-muted-foreground">Visible</span>
                </div>
                <div className="sm:col-span-1 flex justify-end pt-5">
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
            ))}
            {errors.stats && <p className="text-xs text-destructive">{errors.stats.message}</p>}
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
