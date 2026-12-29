import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Box,
  Button,
  Collapse,
  FormControl,
  IconButton,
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
import {
  selectAllShipments,
  selectShipmentById,
  selectUniqueCities,
} from '../../store/selectors';
import {
  assignShipmentToDriver,
  updateShipmentPriority,
  updateShipmentStatus,
} from '../../store/shipmentsSlice';
import { MONO_FONT, MOTION } from '../../theme';
import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import {
  formatCurrency,
  getPriorityTone,
  getStatusTone,
} from '../../utils/shipmentStyles';
import { FailureNoteDialog } from '../driver/FailureNoteDialog';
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
  zIndex: 5,
  bgcolor: 'surface.raised',
  boxShadow: '2px 0 8px -4px rgba(24, 23, 21, 0.14)',
  whiteSpace: 'nowrap' as const,
  fontWeight: 500,
  color: 'text.secondary',
  fontSize: '0.8125rem',
  minWidth: 142,
};

const STICKY_LEFT_BODY_SX = {
  position: 'sticky' as const,
  left: 0,
  zIndex: 2,
  bgcolor: 'background.paper',
  boxShadow: '2px 0 8px -4px rgba(24, 23, 21, 0.14)',
  whiteSpace: 'nowrap' as const,
  minWidth: 142,
  py: 1.25,
  backgroundClip: 'padding-box',
};

const STICKY_RIGHT_HEADER_SX = {
  position: 'sticky' as const,
  right: 0,
  zIndex: 5,
  bgcolor: 'surface.raised',
  boxShadow: '-2px 0 8px -4px rgba(24, 23, 21, 0.14)',
  whiteSpace: 'nowrap' as const,
  fontWeight: 500,
  color: 'text.secondary',
  fontSize: '0.8125rem',
  minWidth: 112,
};

const STICKY_RIGHT_BODY_SX = {
  position: 'sticky' as const,
  right: 0,
  zIndex: 2,
  bgcolor: 'background.paper',
  boxShadow: '-2px 0 8px -4px rgba(24, 23, 21, 0.14)',
  whiteSpace: 'nowrap' as const,
  minWidth: 112,
  py: 1.25,
  backgroundClip: 'padding-box',
};

const HEADER_CELL_SX = {
  zIndex: 3,
  bgcolor: 'surface.raised',
  fontWeight: 500,
  color: 'text.secondary',
  fontSize: '0.8125rem',
  whiteSpace: 'nowrap' as const,
};

const BODY_CELL_SX = {
  whiteSpace: 'nowrap' as const,
  py: 1.25,
};

function buildManifestSummary(shipment: Shipment): string {
  const count = shipment.items.length;
  const label = count === 1 ? '1 item' : `${count} items`;
  const titles = shipment.items.map((item) => item.title).join(', ');
  return `${label}: ${titles}`;
}

interface ShipmentTableRowProps {
  shipment: Shipment;
  expanded: boolean;
  onToggleExpand: (shipmentId: string) => void;
  onPriorityChange: (shipmentId: string, priority: ShipmentPriority) => void;
  onStatusChange: (shipment: Shipment, status: ShipmentStatus) => void;
  onViewCart: (shipmentId: string) => void;
}

const ShipmentTableRow = memo(function ShipmentTableRow({
  shipment,
  expanded,
  onToggleExpand,
  onPriorityChange,
  onStatusChange,
  onViewCart,
}: ShipmentTableRowProps) {
  const recipientSummary = shipment.companyName
    ? `${shipment.recipientName} — ${shipment.companyName}`
    : shipment.recipientName;
  const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;
  const manifestSummary = buildManifestSummary(shipment);
  const priorityTone = getPriorityTone(shipment.priority);
  const statusTone = getStatusTone(shipment.status);
  const hasFailureNote =
    shipment.status === 'Failed' && shipment.driverNote.trim().length > 0;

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

  const statusSelect = (
    <Select
      size="small"
      value={shipment.status}
      SelectDisplayProps={{
        'aria-label': `Status for ${shipment.trackingId}`,
      }}
      renderValue={(selected) =>
        selected === 'Failed' && hasFailureNote
          ? `Failed (${shipment.driverNote})`
          : selected
      }
      onChange={(event) =>
        onStatusChange(shipment, event.target.value as ShipmentStatus)
      }
      sx={{
        minWidth: 156,
        maxWidth: 210,
        bgcolor: statusTone.bg,
        transition: 'background-color 160ms ease',
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: statusTone.border,
          transition: 'border-color 160ms ease',
        },
        '& .MuiSelect-select': {
          py: 0.5,
          fontSize: '0.8125rem',
          color: statusTone.text,
          fontWeight: 500,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        },
      }}
    >
      {STATUS_OPTIONS.map((option) => (
        <MenuItem key={option} value={option}>
          {option}
        </MenuItem>
      ))}
    </Select>
  );

  return (
    <>
      <TableRow
        hover
        sx={{
          transition: 'background-color 120ms ease',
          '& th[data-sticky="true"], & td[data-sticky="true"]': {
            transition: 'background-color 120ms ease',
          },
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover': {
              bgcolor: 'surface.hover',
            },
            '&:hover th[data-sticky="true"], &:hover td[data-sticky="true"]': {
              bgcolor: 'surface.hover',
            },
          },
        }}
      >
        <TableCell component="th" scope="row" data-sticky="true" sx={STICKY_LEFT_BODY_SX}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <IconButton
              size="small"
              aria-label={`Expand manifest for ${shipment.trackingId}`}
              aria-expanded={expanded}
              onClick={() => onToggleExpand(shipment.id)}
              sx={{ p: 0.25, color: 'text.secondary' }}
            >
              <KeyboardArrowDownIcon
                sx={{
                  fontSize: 18,
                  transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: `transform 180ms ${MOTION.easeOut}`,
                  '@media (prefers-reduced-motion: reduce)': {
                    transition: 'none',
                  },
                }}
              />
            </IconButton>
            <Typography
              variant="body2"
              noWrap
              sx={{
                fontFamily: MONO_FONT,
                fontWeight: 500,
                fontSize: '0.8125rem',
                color: 'primary.main',
              }}
            >
              {shipment.trackingId}
            </Typography>
          </Stack>
        </TableCell>

        <TableCell sx={{ ...BODY_CELL_SX, maxWidth: 216 }}>
          <Tooltip title={recipientSummary} arrow placement="top-start">
            <Typography variant="body2" noWrap sx={{ maxWidth: 196 }}>
              {recipientSummary}
            </Typography>
          </Tooltip>
        </TableCell>

        <TableCell sx={BODY_CELL_SX}>
          <Typography
            variant="caption"
            noWrap
            sx={{ fontFamily: MONO_FONT, color: 'text.secondary' }}
          >
            {shipment.phone}
          </Typography>
        </TableCell>

        <TableCell sx={{ ...BODY_CELL_SX, maxWidth: 204 }}>
          <Tooltip title={fullAddress} arrow placement="top-start">
            <Typography variant="body2" noWrap sx={{ maxWidth: 184 }}>
              {shipment.streetAddress}
            </Typography>
          </Tooltip>
        </TableCell>

        <TableCell sx={BODY_CELL_SX}>
          <Typography variant="body2" noWrap>
            {shipment.city}{' '}
            <Box
              component="span"
              sx={{ fontFamily: MONO_FONT, fontSize: '0.78rem', color: 'text.disabled' }}
            >
              / {shipment.postalCode}
            </Box>
          </Typography>
        </TableCell>

        <TableCell sx={{ ...BODY_CELL_SX, maxWidth: 224 }}>
          <Tooltip title={manifestTooltip} arrow placement="top-start">
            <Typography variant="body2" noWrap sx={{ maxWidth: 204, color: 'text.secondary' }}>
              {manifestSummary}
            </Typography>
          </Tooltip>
        </TableCell>

        <TableCell align="right" sx={BODY_CELL_SX}>
          <Typography
            variant="body2"
            noWrap
            sx={{
              fontFamily: MONO_FONT,
              fontWeight: 500,
              fontSize: '0.8125rem',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatCurrency(shipment.codTotal)}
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
              onPriorityChange(
                shipment.id,
                event.target.value as ShipmentPriority,
              )
            }
            sx={{
              minWidth: 112,
              bgcolor: priorityTone.bg,
              transition: 'background-color 160ms ease',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: priorityTone.border,
                transition: 'border-color 160ms ease',
              },
              '& .MuiSelect-select': {
                py: 0.5,
                fontSize: '0.8125rem',
                color: priorityTone.text,
                fontWeight: 500,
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
          {hasFailureNote ? (
            <Tooltip title={`Failure note: ${shipment.driverNote}`} arrow placement="top">
              <Box component="span" sx={{ display: 'inline-block' }}>
                {statusSelect}
              </Box>
            </Tooltip>
          ) : (
            statusSelect
          )}
        </TableCell>

        <TableCell
          align="right"
          data-sticky="true"
          sx={STICKY_RIGHT_BODY_SX}
        >
          <Button
            size="small"
            variant="outlined"
            color="secondary"
            onClick={() => onViewCart(shipment.id)}
            sx={{
              whiteSpace: 'nowrap',
              height: 30,
              px: 1.5,
              fontSize: '0.78rem',
              color: 'text.primary',
            }}
          >
            View Cart
          </Button>
        </TableCell>
      </TableRow>

      <TableRow>
        <TableCell
          colSpan={10}
          sx={{
            p: 0,
            borderBottom: expanded ? 1 : 0,
            borderColor: 'divider',
            bgcolor: 'background.default',
          }}
        >
          <Collapse in={expanded} unmountOnExit>
            <Box
              sx={{
                position: 'sticky',
                left: 0,
                maxWidth: 'min(780px, calc(100vw - 64px))',
                p: 2,
              }}
            >
              <Stack spacing={1.5}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Typography variant="subtitle2">
                    Parcel manifest — {shipment.trackingId} ({shipment.items.length}{' '}
                    {shipment.items.length === 1 ? 'item' : 'items'})
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {fullAddress}
                  </Typography>
                </Stack>

                {hasFailureNote && (
                  <Alert severity="error" variant="outlined" sx={{ py: 0.25 }}>
                    Failure note: {shipment.driverNote}
                  </Alert>
                )}

                <TableContainer
                  sx={{
                    overflowX: 'auto',
                    bgcolor: 'background.paper',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: '8px',
                  }}
                >
                  <Table
                    size="small"
                    aria-label={`Nested manifest for ${shipment.trackingId}`}
                  >
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'surface.raised' }}>
                        <TableCell sx={{ fontWeight: 500, color: 'text.secondary' }}>
                          Product Title
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                          Qty
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                          Unit Price
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                          Subtotal
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {shipment.items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.title}</TableCell>
                          <TableCell
                            align="right"
                            sx={{ fontFamily: MONO_FONT, fontVariantNumeric: 'tabular-nums' }}
                          >
                            {item.quantity}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{ fontFamily: MONO_FONT, fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCurrency(item.price)}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{ fontFamily: MONO_FONT, fontVariantNumeric: 'tabular-nums' }}
                          >
                            {formatCurrency(item.subtotal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Stack>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
});

export function MasterShipmentTable() {
  const dispatch = useAppDispatch();
  const allShipments = useAppSelector(selectAllShipments);
  const cities = useAppSelector(selectUniqueCities);

  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [statusFilter, setStatusFilter] = useState<'All' | ShipmentStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | ShipmentPriority>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  const [failureShipmentId, setFailureShipmentId] = useState<string | null>(null);

  const selectedShipment = useAppSelector((state) =>
    selectShipmentById(state, selectedShipmentId),
  );
  const failureShipment = useAppSelector((state) =>
    selectShipmentById(state, failureShipmentId),
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    cityFilter !== 'All';

  const filteredShipments = useMemo(() => {
    const query = deferredQuery.trim().toLowerCase();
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
  }, [allShipments, deferredQuery, statusFilter, priorityFilter, cityFilter]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCityFilter('All');
  };

  const handleToggleExpand = useCallback((shipmentId: string) => {
    setExpandedIds((prev) => ({ ...prev, [shipmentId]: !prev[shipmentId] }));
  }, []);

  const handlePriorityChange = useCallback(
    (shipmentId: string, priority: ShipmentPriority) => {
      dispatch(updateShipmentPriority({ shipmentId, priority }));
    },
    [dispatch],
  );

  const handleStatusChange = useCallback(
    (shipment: Shipment, nextStatus: ShipmentStatus) => {
      if (nextStatus === 'Failed') {
        setFailureShipmentId(shipment.id);
        return;
      }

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
          driverId: DEFAULT_DRIVER_ID,
        }),
      );
    },
    [dispatch],
  );

  const handleFailureSubmit = useCallback(
    (shipmentId: string, note: string) => {
      dispatch(
        updateShipmentStatus({
          shipmentId,
          status: 'Failed',
          driverNote: note,
          driverId: DEFAULT_DRIVER_ID,
        }),
      );
      setFailureShipmentId(null);
    },
    [dispatch],
  );

  const handleViewCart = useCallback((shipmentId: string) => {
    setSelectedShipmentId(shipmentId);
  }, []);

  return (
    <Box>
      <Paper sx={{ p: 2, mb: 2, borderRadius: '12px' }}>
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
              placeholder="Search by Tracking ID or Recipient"
              slotProps={{
                htmlInput: { 'aria-label': 'Search shipments' },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ minWidth: { xs: '100%', sm: 296 }, flexGrow: { sm: 1, lg: 0 } }}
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
                color="secondary"
                size="small"
                startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
                onClick={handleResetFilters}
                sx={{ height: 36 }}
              >
                Reset Filters
              </Button>
            )}
          </Stack>

          <Typography
            variant="caption"
            sx={{
              whiteSpace: 'nowrap',
              fontFamily: MONO_FONT,
              fontVariantNumeric: 'tabular-nums',
              color: 'text.secondary',
            }}
          >
            Showing {filteredShipments.length} of {allShipments.length} shipments
          </Typography>
        </Stack>
      </Paper>

      <TableContainer
        component={Paper}
        tabIndex={0}
        role="region"
        aria-label="Master shipment table scroll container"
        sx={{
          overflowX: 'auto',
          maxHeight: 540,
          borderRadius: '12px',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 2,
          },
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
                    No shipments match active search or filters
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredShipments.map((shipment) => (
                <ShipmentTableRow
                  key={shipment.id}
                  shipment={shipment}
                  expanded={Boolean(expandedIds[shipment.id])}
                  onToggleExpand={handleToggleExpand}
                  onPriorityChange={handlePriorityChange}
                  onStatusChange={handleStatusChange}
                  onViewCart={handleViewCart}
                />
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <ManifestDialog
        shipment={selectedShipment}
        open={selectedShipment !== null}
        onClose={() => setSelectedShipmentId(null)}
      />

      <FailureNoteDialog
        shipment={failureShipment}
        open={failureShipment !== null}
        onClose={() => setFailureShipmentId(null)}
        onSubmit={handleFailureSubmit}
      />
    </Box>
  );
}
