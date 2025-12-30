import { FormLabel } from "./ui/FormLabel";
import { FormInput } from "./ui/FormInput";
import { FormTextarea } from "./ui/FormTextarea";
import { Button } from "./ui/Button";

interface AddItemFormProps {
  title: string;
  description: string;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isReady: boolean;
}

export function AddItemForm({
  title,
  description,
  onTitleChange,
  onDescriptionChange,
  onSubmit,
  isReady,
}: AddItemFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <FormLabel htmlFor="title">Title</FormLabel>
        <FormInput
          id="title"
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Enter a title..."
          required
        />
      </div>
      <div>
        <FormLabel htmlFor="description">Description</FormLabel>
        <FormTextarea
          id="description"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          rows={4}
          placeholder="Enter a description..."
          required
        />
      </div>
      <Button type="submit" disabled={!isReady} fullWidth>
        Add Item
      </Button>
    </form>
  );
}
