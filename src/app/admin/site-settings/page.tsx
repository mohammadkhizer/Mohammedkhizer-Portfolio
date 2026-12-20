"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-warning";
import { SiteSettingsSchema } from "@/lib/validations/cms";
import { Loader2, ExternalLink, Save, Sliders, Globe } from "lucide-react";

type SiteSettingsFormValues = z.infer<typeof SiteSettingsSchema>;

export default function SiteSettingsAdmin() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);

  const form = useForm<SiteSettingsFormValues>({
    resolver: zodResolver(SiteSettingsSchema),
    defaultValues: {
      metaTitle: "",
      metaDescription: "",
      footerBio: "",
      contactEmail: "",
      contactPhone: "",
      socialLinks: {
        github: "",
        linkedin: "",
        instagram: "",
        twitter: "",
      },
      isPublished: true,
    },
  });

  const { isDirty, isSubmitting, errors } = form.formState;
  useUnsavedChangesWarning(isDirty);

  React.useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/admin/cms/site-settings");
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load settings");
        }
        const d = json.data;
        form.reset({
          metaTitle: d.metaTitle || "",
          metaDescription: d.metaDescription || "",
          footerBio: d.footerBio || "",
          contactEmail: d.contactEmail || "",
          contactPhone: d.contactPhone || "",
          socialLinks: {
            github: d.socialLinks?.github || "",
            linkedin: d.socialLinks?.linkedin || "",
            instagram: d.socialLinks?.instagram || "",
            twitter: d.socialLinks?.twitter || "",
          },
          isPublished: d.isPublished !== false,
        });
      } catch (err: any) {
        toast({
          variant: "destructive",
          title: "Failed to load settings",
          description: err.message,
        });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [form, toast]);

  const onSubmit = async (values: SiteSettingsFormValues) => {
    try {
      const res = await fetch("/api/admin/cms/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save site settings");
      }
      form.reset(values);
      toast({
        title: "Site Settings Saved",
        description: "Global site metadata, footer, and social links updated.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: err.message || "Failed to save site settings.",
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
            <Sliders className="w-6 h-6 text-primary" />
            Site Settings &amp; Global Metadata
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure SEO metadata, footer copy, contact information, and public social profiles.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isDirty && <span className="text-xs font-medium text-amber-500">Unsaved changes</span>}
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
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              SEO &amp; Footer Copy
            </CardTitle>
            <CardDescription>Default metadata and brand description.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="metaTitle">Default Meta Title</Label>
              <Input id="metaTitle" {...form.register("metaTitle")} />
              {errors.metaTitle && <p className="text-xs text-destructive">{errors.metaTitle.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="metaDescription">Default Meta Description</Label>
              <Textarea id="metaDescription" rows={2} {...form.register("metaDescription")} />
              {errors.metaDescription && <p className="text-xs text-destructive">{errors.metaDescription.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="footerBio">Footer Bio</Label>
              <Textarea id="footerBio" rows={2} {...form.register("footerBio")} />
              {errors.footerBio && <p className="text-xs text-destructive">{errors.footerBio.message}</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Contact &amp; Social Links</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact Email</Label>
              <Input id="contactEmail" type="email" {...form.register("contactEmail")} />
              {errors.contactEmail && <p className="text-xs text-destructive">{errors.contactEmail.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactPhone">Contact Phone</Label>
              <Input id="contactPhone" {...form.register("contactPhone")} />
              {errors.contactPhone && <p className="text-xs text-destructive">{errors.contactPhone.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="github">GitHub URL</Label>
              <Input id="github" {...form.register("socialLinks.github")} />
              {errors.socialLinks?.github && <p className="text-xs text-destructive">{errors.socialLinks.github.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input id="linkedin" {...form.register("socialLinks.linkedin")} />
              {errors.socialLinks?.linkedin && <p className="text-xs text-destructive">{errors.socialLinks.linkedin.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram URL</Label>
              <Input id="instagram" {...form.register("socialLinks.instagram")} />
              {errors.socialLinks?.instagram && <p className="text-xs text-destructive">{errors.socialLinks.instagram.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="twitter">X / Twitter URL (Optional)</Label>
              <Input id="twitter" {...form.register("socialLinks.twitter")} />
              {errors.socialLinks?.twitter && <p className="text-xs text-destructive">{errors.socialLinks.twitter.message}</p>}
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
