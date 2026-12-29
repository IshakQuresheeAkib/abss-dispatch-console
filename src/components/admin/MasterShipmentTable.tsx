import { useMemo, useState } from 'react';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import {
  Box,
  Button,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { DEFAULT_DRIVER_ID } from '../../config/firebase';
import { useAppDispatch, useAppSelector } from '../../store';
import { selectAllShipments, selectUniqueCities } from '../../store/selectors';
import {
  assignShipmentToDriver,
  updateShipmentPriority,
  updateShipmentStatus,
} from '../../store/shipmentsSlice';
import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import { ManifestDialog } from './ManifestDialog';

const STATUS_OPTIONS: readonly ShipmentStatus[] = [
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
];

const PRIORITY_OPTIONS: readonly ShipmentPriority[] = [
  'Standard',
  'Express',
  'Fragile',
];

const STICKY_LEFT_HEADER_SX = {
  position: 'sticky' as const,
  left: 0,
  zIndex: 4,
  bgcolor: '#F8FAFC',
  boxShadow: '2px 0 6px -2px rgba(15, 23, 42, 0.12)',
  whiteSpace: 'nowrap' as const,
  fontWeight: 700,
  minWidth: 120,
};

const STICKY_LEFT_BODY_SX = {
  position: 'sticky' as const,
  left: 0,
  zIndex: 2,
  bgcolor: '#FFFFFF',
  boxShadow: '2px 0 6px -2px rgba(15, 23, 42, 0.12)',
  whiteSpace: 'nowrap' as const,
  minWidth: 120,
};

const STICKY_RIGHT_HEADER_SX = {
  position: 'sticky' as const,
  right: 0,
  zIndex: 4,
  bgcolor: '#F8FAFC',
  boxShadow: '-2px 0 6px -2px rgba(15, 23, 42, 0.12)',
  whiteSpace: 'nowrap' as const,
  fontWeight: 700,
  minWidth: 130,
};

const STICKY_RIGHT_BODY_SX = {
  position: 'sticky' as const,
  right: 0,
  zIndex: 2,
  bgcolor: '#FFFFFF',
  boxShadow: '-2px 0 6px -2px rgba(15, 23, 42, 0.12)',
  whiteSpace: 'nowrap' as const,
  minWidth: 130,
};

const HEADER_CELL_SX = {
  bgcolor: '#F8FAFC',
  fontWeight: 700,
  whiteSpace: 'nowrap' as const,
};

const BODY_CELL_SX = {
  whiteSpace: 'nowrap' as const,
};

function buildManifestSummary(shipment: Shipment): string {
  const count = shipment.items.length;
  const label = count === 1 ? '1 item' : `${count} items`;
  const titles = shipment.items.map((item) => item.title).join(', ');
  return `${label}: ${titles}`;
}

export function MasterShipmentTable() {
  const dispatch = useAppDispatch();
  const allShipments = useAppSelector(selectAllShipments);
  const cities = useAppSelector(selectUniqueCities);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ShipmentStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | ShipmentPriority>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    cityFilter !== 'All';

  const filteredShipments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allShipments.filter((shipment) => {
      if (query) {
        const matchesTracking = shipment.trackingId.toLowerCase().includes(query);
        const matchesRecipient = shipment.recipientName.toLowerCase().includes(query);
        if (!matchesTracking && !matchesRecipient) {
          return false;
        }
      }
      if (statusFilter !== 'All' && shipment.status !== statusFilter) {
        return false;
      }
      if (priorityFilter !== 'All' && shipment.priority !== priorityFilter) {
        return false;
      }
      if (cityFilter !== 'All' && shipment.city !== cityFilter) {
        return false;
      }
      return true;
    });
  }, [allShipments, searchQuery, statusFilter, priorityFilter, cityFilter]);

  const selectedShipment = useMemo(
    () => allShipments.find((item) => item.id === selectedShipmentId) ?? null,
    [allShipments, selectedShipmentId],
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCityFilter('All');
  };

  const handleStatusChange = (shipment: Shipment, nextStatus: ShipmentStatus) => {
    if (
      nextStatus === 'Out for Delivery' &&
      (shipment.status === 'Unassigned' || shipment.assignedDriverId === null)
    ) {
      dispatch(
        assignShipmentToDriver({
          shipmentId: shipment.id,
          driverId: DEFAULT_DRIVER_ID,
        }),
      );
      return;
    }

    dispatch(
      updateShipmentStatus({
        shipmentId: shipment.id,
        status: nextStatus,
      }),
    );
  };

  return (
    <Box>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', lg: 'center' }}
          justifyContent="space-between"
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            sx={{ flexGrow: 1 }}
            flexWrap="wrap"
            useFlexGap
          >
            <TextField
              size="small"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by Tracking ID or Recipient..."
              slotProps={{
                htmlInput: { 'aria-label': 'Search shipments' },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ minWidth: { xs: '100%', sm: 260 }, flexGrow: { sm: 1, lg: 0 } }}
            />

            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel id="filter-status-label">Status</InputLabel>
              <Select
                labelId="filter-status-label"
                id="filter-status-select"
                label="Status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as 'All' | ShipmentStatus)
                }
              >
                <MenuItem value="All">All</MenuItem>
                {STATUS_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel id="filter-priority-label">Priority</InputLabel>
              <Select
                labelId="filter-priority-label"
                id="filter-priority-select"
                label="Priority"
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value as 'All' | ShipmentPriority)
                }
              >
                <MenuItem value="All">All</MenuItem>
                {PRIORITY_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel id="filter-city-label">City</InputLabel>
              <Select
                labelId="filter-city-label"
                id="filter-city-select"
                label="City"
                value={cityFilter}
                onChange={(event) => setCityFilter(event.target.value)}
              >
                <MenuItem value="All">All</MenuItem>
                {cities.map((city) => (
                  <MenuItem key={city} value={city}>
                    {city}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {hasActiveFilters && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<RestartAltIcon fontSize="small" />}
                onClick={handleResetFilters}
              >
                Reset Filters
              </Button>
            )}
          </Stack>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ whiteSpace: 'nowrap', fontWeight: 500 }}
          >
            Showing {filteredShipments.length} of {allShipments.length} shipments
          </Typography>
        </Stack>
      </Paper>

      <TableContainer
        component={Paper}
        sx={{
          overflowX: 'auto',
          maxHeight: 540,
        }}
      >
        <Table stickyHeader size="small" aria-label="Master shipment table">
          <TableHead>
            <TableRow>
              <TableCell sx={STICKY_LEFT_HEADER_SX}>Tracking ID</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Recipient &amp; Company</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Phone</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Full Street Address</TableCell>
              <TableCell sx={HEADER_CELL_SX}>City / Postal Code</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Manifest Items Summary</TableCell>
              <TableCell align="right" sx={HEADER_CELL_SX}>
                COD Total
              </TableCell>
              <TableCell sx={HEADER_CELL_SX}>Priority</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Status</TableCell>
              <TableCell align="right" sx={STICKY_RIGHT_HEADER_SX}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredShipments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 5 }}>
                  <Typography variant="body2" color="text.secondary">
                    No shipments match your active search or filters.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredShipments.map((shipment) => {
                const recipientSummary = shipment.companyName
                  ? `${shipment.recipientName} — ${shipment.companyName}`
                  : shipment.recipientName;
                const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;
                const manifestSummary = buildManifestSummary(shipment);
                const manifestTooltip = (
                  <Box>
                    {shipment.items.map((item) => (
                      <Typography
                        key={item.id}
                        variant="caption"
                        display="block"
                        sx={{ color: 'inherit' }}
                      >
                        {item.title} × {item.quantity}
                      </Typography>
                    ))}
                  </Box>
                );

                return (
                  <TableRow
                    key={shipment.id}
                    hover
                    sx={{
                      '&:hover td[data-sticky="true"]': {
                        bgcolor: '#F8FAFC',
                      },
                    }}
                  >
                    <TableCell data-sticky="true" sx={STICKY_LEFT_BODY_SX}>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{
                          fontFamily: 'monospace',
                          fontWeight: 700,
                          color: 'primary.main',
                        }}
                      >
                        {shipment.trackingId}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ ...BODY_CELL_SX, maxWidth: 210 }}>
                      <Tooltip title={recipientSummary} arrow placement="top-start">
                        <Typography variant="body2" noWrap sx={{ maxWidth: 190 }}>
                          {recipientSummary}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={BODY_CELL_SX}>
                      <Typography variant="body2" noWrap>
                        {shipment.phone}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ ...BODY_CELL_SX, maxWidth: 200 }}>
                      <Tooltip title={fullAddress} arrow placement="top-start">
                        <Typography variant="body2" noWrap sx={{ maxWidth: 184 }}>
                          {shipment.streetAddress}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={BODY_CELL_SX}>
                      <Typography variant="body2" noWrap>
                        {shipment.city} / {shipment.postalCode}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ ...BODY_CELL_SX, maxWidth: 220 }}>
                      <Tooltip title={manifestTooltip} arrow placement="top-start">
                        <Typography variant="body2" noWrap sx={{ maxWidth: 204 }}>
                          {manifestSummary}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell align="right" sx={BODY_CELL_SX}>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
                      >
                        ${shipment.codTotal.toFixed(2)}
                      </Typography>
                    </TableCell>

                    <TableCell sx={BODY_CELL_SX}>
                      <Select
                        size="small"
                        value={shipment.priority}
                        SelectDisplayProps={{
                          'aria-label': `Priority for ${shipment.trackingId}`,
                        }}
                        onChange={(event) =>
                          dispatch(
                            updateShipmentPriority({
                              shipmentId: shipment.id,
                              priority: event.target.value as ShipmentPriority,
                            }),
                          )
                        }
                        sx={{
                          minWidth: 112,
                          '& .MuiSelect-select': {
                            py: 0.5,
                            fontSize: '0.8125rem',
                          },
                        }}
                      >
                        {PRIORITY_OPTIONS.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>

                    <TableCell sx={BODY_CELL_SX}>
                      <Select
                        size="small"
                        value={shipment.status}
                        SelectDisplayProps={{
                          'aria-label': `Status for ${shipment.trackingId}`,
                        }}
                        onChange={(event) =>
                          handleStatusChange(
                            shipment,
                            event.target.value as ShipmentStatus,
                          )
                        }
                        sx={{
                          minWidth: 148,
                          '& .MuiSelect-select': {
                            py: 0.5,
                            fontSize: '0.8125rem',
                          },
                        }}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>

                    <TableCell
                      align="right"
                      data-sticky="true"
                      sx={STICKY_RIGHT_BODY_SX}
                    >
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ShoppingBagOutlinedIcon fontSize="small" />}
                        onClick={() => setSelectedShipmentId(shipment.id)}
                        sx={{ whiteSpace: 'nowrap' }}
                      >
                        View Cart
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <ManifestDialog
        shipment={selectedShipment}
        open={selectedShipment !== null}
        onClose={() => setSelectedShipmentId(null)}
      />
    </Box>
  );
}
