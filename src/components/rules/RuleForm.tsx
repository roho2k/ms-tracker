"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  filterRuleSchema,
  type FilterRuleFormValues,
} from "@/lib/validations/filter-rule";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useState } from "react";

interface RuleFormProps {
  defaultValues?: Partial<FilterRuleFormValues>;
  onSubmit: (values: FilterRuleFormValues) => Promise<void>;
  submitLabel?: string;
}

export function RuleForm({
  defaultValues,
  onSubmit,
  submitLabel = "Save Rule",
}: RuleFormProps) {
  const [keywordsInput, setKeywordsInput] = useState(
    defaultValues?.subject_keywords?.join(", ") ?? ""
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FilterRuleFormValues>({
    resolver: zodResolver(filterRuleSchema),
    defaultValues: {
      name: "",
      sender_filter: null,
      subject_keywords: [],
      label_ids: [],
      date_from: null,
      date_to: null,
      has_attachment: false,
      gmail_query_override: null,
      is_active: true,
      ...defaultValues,
    },
  });

  const hasAttachment = watch("has_attachment");
  const isActive = watch("is_active");

  function handleKeywordsChange(value: string) {
    setKeywordsInput(value);
    const keywords = value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setValue("subject_keywords", keywords);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <CardHeader>
          <CardTitle>
            {defaultValues?.name ? "Edit Rule" : "New Rule"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Rule Name *</Label>
            <Input
              id="name"
              placeholder="e.g. Amazon Order Confirmations"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sender_filter">Sender Filter</Label>
            <Input
              id="sender_filter"
              placeholder="e.g. auto-confirm@amazon.com"
              {...register("sender_filter")}
            />
            <p className="text-xs text-muted-foreground">
              Email address or domain to filter by
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject_keywords">Subject Keywords</Label>
            <Input
              id="subject_keywords"
              placeholder="e.g. order confirmation, shipping update"
              value={keywordsInput}
              onChange={(e) => handleKeywordsChange(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Comma-separated keywords to match in subject line
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date_from">Date From</Label>
              <Input id="date_from" type="date" {...register("date_from")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date_to">Date To</Label>
              <Input id="date_to" type="date" {...register("date_to")} />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Switch
              id="has_attachment"
              checked={hasAttachment}
              onCheckedChange={(checked) => setValue("has_attachment", checked)}
            />
            <Label htmlFor="has_attachment">Has Attachment</Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gmail_query_override">
              Gmail Query Override
            </Label>
            <Textarea
              id="gmail_query_override"
              placeholder="e.g. from:example@gmail.com subject:invoice after:2024/01/01"
              {...register("gmail_query_override")}
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              If set, this raw Gmail query replaces all other filters above
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Switch
              id="is_active"
              checked={isActive}
              onCheckedChange={(checked) => setValue("is_active", checked)}
            />
            <Label htmlFor="is_active">Active</Label>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : submitLabel}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
