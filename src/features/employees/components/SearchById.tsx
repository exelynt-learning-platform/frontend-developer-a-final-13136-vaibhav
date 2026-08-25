import { useState } from 'react';
import { Button, InputAdornment, Stack, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

interface SearchByIdProps {
  onSearch: (id: string) => void;
  onClear: () => void;
  disabled?: boolean;
}

/** Purely presentational search box for the "find employee by ID" feature. */
export function SearchById({ onSearch, onClear, disabled }: SearchByIdProps) {
  const [id, setId] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = id.trim();
    if (trimmed) {
      onSearch(trimmed);
    }
  };

  const handleClear = () => {
    setId('');
    onClear();
  };

  return (
    <Stack component="form" direction="row" spacing={1} onSubmit={handleSubmit} flexWrap="wrap">
      <TextField
        size="small"
        placeholder="Search by employee ID…"
        value={id}
        onChange={(e) => {
          setId(e.target.value);
          if (e.target.value === '') {
            onClear();
          }
        }}
        slotProps={{
          htmlInput: { 'aria-label': 'Search employee by ID' },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ minWidth: 220 }}
      />
      <Button type="submit" variant="outlined" disabled={disabled || !id.trim()}>
        Search
      </Button>
      {id && (
        <Button
          type="button"
          color="inherit"
          startIcon={<ClearIcon fontSize="small" />}
          onClick={handleClear}
        >
          Clear
        </Button>
      )}
    </Stack>
  );
}
