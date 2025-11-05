# Parallel Download Accelerator

## Overview

This is a web-based parallel download accelerator that speeds up file downloads by splitting large files into concurrent ranged HTTP requests. The application uses WebSocket connections to stream file chunks from the server to the client, where they are reassembled and offered as a downloadable blob. The project serves as an educational prototype demonstrating HTTP range requests with real-time progress tracking and activity logging.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling

**Design System**: Modern developer tool aesthetic inspired by Linear, Vercel, and Railway. Emphasizes information clarity, purposeful hierarchy for real-time data, and a distraction-free workspace. Uses Inter for UI text and JetBrains Mono for monospace/technical content.

**State Management**: React hooks (useState, useEffect, useRef) for local component state. TanStack Query configured but not actively used for data fetching.

**Routing**: Wouter for client-side routing (minimal implementation with Home and NotFound pages)

**Real-time Communication**: WebSocket client that connects to the server, sends download requests with URL and number of parallel parts, receives binary chunks and metadata, and reassembles file chunks in correct order using buffer management.

### Backend Architecture

**Runtime**: Node.js with TypeScript

**Web Framework**: Express.js for HTTP server and API routing

**WebSocket Server**: ws library for bidirectional communication with the frontend

**Core Download Logic**:
- Probes target URLs with HEAD requests to check file size and range support
- Splits files into equal parts based on user-specified parallelism
- Issues concurrent ranged HTTP GET requests using the Fetch API
- Streams response chunks over WebSocket with metadata (partIndex, offset, length)
- Sends completion signals when each part finishes downloading

**Development Server**: Vite middleware integrated with Express for HMR and asset serving in development mode

### Data Storage

**Database**: PostgreSQL (via Neon serverless) configured but minimal usage

**ORM**: Drizzle ORM with schema definition for users table (appears to be template code not actively used by download functionality)

**Session Storage**: In-memory storage implementation (MemStorage class) for user management

**Runtime Data**: File chunks buffered in-memory on client side using useRef to avoid re-renders during streaming

### Authentication & Authorization

**Current State**: Basic user schema exists in shared/schema.ts but no authentication middleware or user session management is implemented in the download workflow. The application appears to be designed for open access without authentication requirements.

### External Dependencies

**UI Components**: Radix UI primitives (@radix-ui/*) for accessible, unstyled component foundations

**Styling**: 
- Tailwind CSS with custom configuration extending the default theme
- Google Fonts: Inter (UI text) and JetBrains Mono (monospace)
- shadcn/ui New York style preset

**HTTP Client**: Native Fetch API for both server-side range requests and client-side WebSocket protocol

**Real-time**: WebSocket protocol (ws library on server, native WebSocket API on client)

**Database Connection**: @neondatabase/serverless for PostgreSQL connectivity

**Development Tools**:
- Replit-specific Vite plugins for error overlay, cartographer, and dev banner
- tsx for running TypeScript directly in development
- esbuild for production server bundling

**Type Safety**: Zod for runtime schema validation (drizzle-zod integration)

**Utilities**:
- clsx and tailwind-merge for conditional className composition
- class-variance-authority for component variant management
- date-fns for date manipulation
- lucide-react for icon components