-- Add new approval status for shipments
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'AVAILABLE';

-- Drop obsolete travel order table
DROP TABLE IF EXISTS "TravelOrder";
