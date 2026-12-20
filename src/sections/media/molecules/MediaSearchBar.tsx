"use client";

import { type SubmitEvent, useState } from "react";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

interface MediaSearchBarProps {
  readonly isLoading: boolean;
  readonly onSearch: (keyword: string) => Promise<void>;
}

export function MediaSearchBar({ isLoading, onSearch }: MediaSearchBarProps) {
  const [keyword, setKeyword] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSearch(keyword.trim());
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <TextField
          id="media-search-keyword"
          label="Cari Media"
          placeholder="Cari nama file atau alt text..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </div>
      <Button type="submit" isLoading={isLoading}>
        Cari
      </Button>
    </form>
  );
}
