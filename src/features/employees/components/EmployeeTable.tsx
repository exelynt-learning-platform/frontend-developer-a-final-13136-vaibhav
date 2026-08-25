import {
  Avatar,
  Chip,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import type { Employee } from '../../../types';

interface EmployeeTableProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

/**
 * Purely presentational table. Receives data and callbacks via props only —
 * it has no knowledge of Redux, HTTP, or where the data came from.
 */
export function EmployeeTable({ employees, onEdit, onDelete }: EmployeeTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table aria-label="Employee list">
        <TableHead>
          <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: 'grey.50' } }}>
            <TableCell>ID</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Mobile</TableCell>
            <TableCell>Country</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {employees.map((employee, index) => (
            <TableRow
              key={employee.id}
              hover
              data-testid={`employee-row-${employee.id}`}
              sx={{ bgcolor: index % 2 === 0 ? 'background.paper' : 'grey.50' }}
            >
              <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary', fontSize: '0.875rem' }}>
                {employee.id}
              </TableCell>
              <TableCell>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem', bgcolor: 'primary.light' }}>
                    {employee.name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="body2">{employee.name}</Typography>
                </Stack>
              </TableCell>
              <TableCell>{employee.email}</TableCell>
              <TableCell>{employee.mobile}</TableCell>
              <TableCell>
                <Chip label={employee.country} size="small" variant="outlined" />
              </TableCell>
              <TableCell align="right">
                <Tooltip title="Edit">
                  <IconButton
                    aria-label={`Edit ${employee.name}`}
                    size="small"
                    onClick={() => onEdit(employee)}
                  >
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton
                    aria-label={`Delete ${employee.name}`}
                    size="small"
                    color="error"
                    onClick={() => onDelete(employee)}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
