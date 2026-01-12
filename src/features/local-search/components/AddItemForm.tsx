"use client";

import { useState } from "react";
import { FormLabel } from "./ui/FormLabel";
import { FormInput } from "./ui/FormInput";
import { FormTextarea } from "./ui/FormTextarea";
import { Button } from "./ui/Button";

interface AddItemFormProps {
  onSubmit: (title: string, description: string) => Promise<void>;
}

export function AddItemForm({ onSubmit }: AddItemFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    await onSubmit(title, description);

    setTitle("");
    setDescription("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <FormLabel htmlFor="title">Title</FormLabel>
        <FormInput
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter a title..."
          required
        />
      </div>
      <div>
        <FormLabel htmlFor="description">Description</FormLabel>
        <FormTextarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Enter a description..."
          required
        />
      </div>
      <Button type="submit" fullWidth>
        Add Item
      </Button>
    </form>
  );
}
