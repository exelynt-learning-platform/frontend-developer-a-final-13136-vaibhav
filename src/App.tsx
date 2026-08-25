import { AppBar, Box, Container, Toolbar, Typography, Chip } from '@mui/material';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import { EmployeeListPage } from './features/employees/containers/EmployeeListPage';
import { useAppSelector } from './app/hooks';

function App() {
  const { items, listStatus } = useAppSelector((state) => state.employees);
  const employeeCount = items.length;

  return (
    <Box minHeight="100vh" bgcolor="background.default">
      <AppBar 
        position="sticky" 
        elevation={1} 
        sx={{ 
          background: 'linear-gradient(90deg, #2563eb 0%, #3b82f6 100%)' 
        }}
      >
        <Toolbar>
          <BadgeOutlinedIcon sx={{ mr: 1.5 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Employee Management
          </Typography>
          {listStatus === 'succeeded' && (
            <Chip 
              label={`${employeeCount} employee${employeeCount === 1 ? '' : 's'}`} 
              size="small" 
              sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', color: 'white', fontWeight: 600 }} 
            />
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <EmployeeListPage />
      </Container>
    </Box>
  );
}

export default App;
