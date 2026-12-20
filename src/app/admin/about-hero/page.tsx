"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-warning";
import { AboutHeroSchema } from "@/lib/validations/cms";
import { Loader2, Plus, Trash2, ExternalLink, Save, UserCircle } from "lucide-react";

type AboutHeroFormValues = z.infer<typeof AboutHeroSchema>;

export default function AboutHeroAdmin() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);

  const form = useForm<AboutHeroFormValues>({
    resolver: zodResolver(AboutHeroSchema),
    defaultValues: {
      pillText: "",
      headline: "",
      headlineHighlight: "",
      subline: "",
      chips: [],
      primaryButtonText: "",
      primaryButtonUrl: "",
      secondaryButtonText: "",
      secondaryButtonUrl: "",
      isPublished: true,
    },
  });

  const { isDirty, isSubmitting, errors } = form.formState;
  useUnsavedChangesWarning(isDirty);

  const chips = form.watch("chips") || [];

  React.useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/admin/cms/about-hero");
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load About Hero");
        }
        const d = json.data;
        form.reset({
          pillText: d.pillText || "",
          headline: d.headline || "",
          headlineHighlight: d.headlineHighlight || "",
          subline: d.subline || "",
          chips: Array.isArray(d.chips) ? d.chips : [],
          primaryButtonText: d.primaryButtonText || "",
          primaryButtonUrl: d.primaryButtonUrl || "",
          secondaryButtonText: d.secondaryButtonText || "",
          secondaryButtonUrl: d.secondaryButtonUrl || "",
          isPublished: d.isPublished !== false,
        });
      } catch (err: any) {
        toast({
          variant: "destructive",
          title: "Failed to load about hero",
          description: err.message,
        });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [form, toast]);

  const onSubmit = async (values: AboutHeroFormValues) => {
    try {
      const res = await fetch("/api/admin/cms/about-hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save About Hero");
      }
      form.reset(values);
      toast({
        title: "About Hero Updated",
        description: "Public /about page has been revalidated.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: err.message || "Failed to save About Hero.",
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
            <UserCircle className="w-6 h-6 text-primary" />
            About Hero Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure the top positioning banner, value chips, and CTAs on the About page.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isDirty && <span className="text-xs font-medium text-amber-500">Unsaved changes</span>}
          <Button variant="outline" size="sm" asChild className="gap-1.5 border-border">
            <Link href="/about" target="_blank">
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
            <CardTitle className="text-lg">Positioning Copy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pillText">Pill Badge Text</Label>
              <Input id="pillText" {...form.register("pillText")} />
              {errors.pillText && <p className="text-xs text-destructive">{errors.pillText.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="headline">Headline</Label>
                <Input id="headline" {...form.register("headline")} />
                {errors.headline && <p className="text-xs text-destructive">{errors.headline.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="headlineHighlight">Highlighted Suffix</Label>
                <Input id="headlineHighlight" {...form.register("headlineHighlight")} />
                {errors.headlineHighlight && <p className="text-xs text-destructive">{errors.headlineHighlight.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subline">Subline</Label>
              <Input id="subline" {...form.register("subline")} />
              {errors.subline && <p className="text-xs text-destructive">{errors.subline.message}</p>}
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border/60 p-4 bg-secondary/10">
              <div>
                <Label htmlFor="isPublished" className="text-sm font-medium">Published</Label>
                <p className="text-xs text-muted-foreground">Control visibility on /about.</p>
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
              <CardTitle className="text-lg">Value Chips</CardTitle>
              <CardDescription>Short trust highlights shown under the subline.</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => form.setValue("chips", [...chips, "New highlight"], { shouldDirty: true })}
              className="gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Chip
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {chips.map((chip, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input
                  value={chip}
                  onChange={(e) => {
                    const next = [...chips];
                    next[idx] = e.target.value;
                    form.setValue("chips", next, { shouldDirty: true });
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    form.setValue(
                      "chips",
                      chips.filter((_, i) => i !== idx),
                      { shouldDirty: true }
                    )
                  }
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Action Buttons</CardTitle>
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
      </form>
    </div>
  );
}
