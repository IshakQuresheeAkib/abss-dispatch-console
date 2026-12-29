import { Box, Container, Typography } from '@mui/material';

export function App() {
  return (
    <Box sx={{ minHeight: '100vh', py: 6 }}>
      <Container maxWidth="md">
        <Typography variant="h4" component="h1" gutterBottom>
          ABSS Dispatch Console
        </Typography>
        <Typography color="text.secondary">
          Logistics &amp; Delivery Route Dispatch Console
        </Typography>
      </Container>
    </Box>
  );
}

export default App;
