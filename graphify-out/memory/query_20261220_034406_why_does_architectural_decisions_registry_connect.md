---
type: "query"
date: "2026-12-20T03:44:06.957043+00:00"
question: "Why does Architectural Decisions Registry connect Content Architecture and Decisions to Embedded App Platform?"
contributor: "graphify"
source_nodes: ["Architectural Decisions Registry", "ADR-001: Embedded Sanity Studio", "page.tsx", "StudioPage()", "Embedded Studio Content Workflow", "Project Overview (Next.js 16 + Sanity v5)", "ChipsXP Web Application Overview"]
---

# Q: Why does Architectural Decisions Registry connect Content Architecture and Decisions to Embedded App Platform?

## Answer

The bridge is ADR-001: Embedded Sanity Studio.

1. Architecture hub: Architectural Decisions Registry references all four ADRs. Four of its five edges stay in Content Architecture and Decisions: ADR-002 sanityFetch/SanityLive, ADR-003 Portable Text article authoring, ADR-004 Header/Footer theming, and the inferred Issues Work Log link. These edges are marked EXTRACTED at confidence 1.0 except the Issues Work Log link, which is INFERRED at 0.66.

2. Single cross-community edge: the registry references ADR-001 with EXTRACTED confidence 1.0. This is the only edge between community 0 (Content Architecture and Decisions) and community 2 (Embedded App Platform).

3. Why ADR-001 anchors the platform community: ADR-001 references docs/project_notes/decisions.md at ADR-001 and connects to the actual Studio route at app/studio/[[...tool]]/page.tsx with EXTRACTED confidence 1.0. That file contains StudioPage() through an EXTRACTED contains edge. ADR-001 also connects to Project Overview in docs/project_notes/key_facts.md (INFERRED 0.88) and Embedded Studio Content Workflow in README.md Introduction (INFERRED 0.83).

4. Shortest traces:
Registry -> ADR-001 -> page.tsx -> StudioPage(). The registry-to-ADR and ADR-to-route edges are EXTRACTED 1.0; page-to-component is EXTRACTED 1.0.
Registry -> ADR-001 -> Embedded Studio Content Workflow is EXTRACTED followed by INFERRED 0.83.
Registry -> ADR-001 -> Project Overview -> ChipsXP Web Application Overview uses INFERRED 0.88 and 0.72 links after the extracted registry edge.

Interpretation: the registry is the decision hub, while ADR-001 is the only decision that simultaneously points to the embedded Studio implementation and the platform-level documentation. That dual anchor is why the graph places ADR-001 in Embedded App Platform and why the registry appears to bridge the two communities. The structural bridge is strongly evidenced; the broader documentation relationships are inferred and should be verified before treating them as design facts.

## Source Nodes

- Architectural Decisions Registry
- ADR-001: Embedded Sanity Studio
- page.tsx
- StudioPage()
- Embedded Studio Content Workflow
- Project Overview (Next.js 16 + Sanity v5)
- ChipsXP Web Application Overview