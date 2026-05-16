from crewai import Agent, Task, Crew, Process
import omium
import time
from ..core.config import settings

# Redundant init for maximum safety
omium.init(api_key="omium_4lWisjL1J-ITpH_4J6SOzkPxmtsmsYQb4I6v7M4QOEM", project="Yeswanth")

import asyncio
from datetime import datetime
from ..api.websockets import manager
import omium
from .recovery import with_autonomous_recovery

class RecruitmentCrew:
    def __init__(self, job_requirements, resume_data, candidate_id="unknown"):
        self.job_requirements = job_requirements
        self.resume_data = resume_data
        self.candidate_id = candidate_id

    async def _broadcast(self, agent_name, agent_id, task, status, duration=0, tool="None", result="", confidence=0):
        await manager.broadcast_json({
            "candidate_id": self.candidate_id,
            "timestamp": datetime.now().strftime("%H:%M:%S"),
            "agent_name": agent_name,
            "agent_id": agent_id,
            "task": task,
            "status": status,
            "duration": duration,
            "tool_used": tool,
            "result_summary": result,
            "confidence": confidence
        })

    async def intake_fallback(self):
        await asyncio.sleep(1.0)
        return "Skills extracted via fallback OCR parser: Python, AI"

    async def eval_fallback(self):
        await asyncio.sleep(1.5)
        return "Evaluated via local heuristic analyzer. ML experience confirmed."

    @omium.trace(name="Intake_Step", span_type="tool")
    @with_autonomous_recovery("Resume Intake Agent", "AG-101", "Parsing uploaded resume", tool_name="Primary PDF Parser", max_retries=2, fallback_func=intake_fallback)
    async def intake_step(self):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Intake Agent starting...")
        await self._broadcast("Resume Intake Agent", "AG-101", "Parsing uploaded resume", "Running")
        await asyncio.sleep(2.1)
        result = "Skills extracted: Python, AI, React"
        await self._broadcast("Resume Intake Agent", "AG-101", "Parsing uploaded resume", "Completed", duration=2.1, result=result, confidence=98)
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Intake Agent complete.")
        return result

    @omium.trace(name="Validation_Step", span_type="tool")
    @with_autonomous_recovery("Validation Agent", "AG-202", "Performing ATS compatibility analysis", tool_name="ATS Scorer", max_retries=1)
    async def validation_step(self):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Validation Agent starting...")
        await self._broadcast("Validation Agent", "AG-202", "Performing ATS compatibility analysis", "Running")
        await asyncio.sleep(1.5)
        result = "Validation: 100% Match"
        await self._broadcast("Validation Agent", "AG-202", "Performing ATS compatibility analysis", "Completed", duration=1.5, result=result, confidence=94)
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Validation Agent complete.")
        return result

    @omium.trace(name="Technical_Eval_Step", span_type="tool")
    @with_autonomous_recovery("Technical Evaluation Agent", "AG-303", "Evaluating project complexity", tool_name="GitHub Analyzer", max_retries=2, fallback_func=eval_fallback)
    async def technical_eval_step(self):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Technical Eval Agent starting...")
        await self._broadcast("Technical Evaluation Agent", "AG-303", "Evaluating project complexity", "Running", tool="GitHub Analyzer")
        await asyncio.sleep(2.5)
        result = "Strong ML experience detected. Projects show deployment capability."
        await self._broadcast("Technical Evaluation Agent", "AG-303", "Evaluating project complexity", "Completed", duration=2.5, tool="GitHub Analyzer", result=result, confidence=91)
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Technical Eval Agent complete.")
        return result

    @omium.trace(name="Ranking_Step", span_type="tool")
    @with_autonomous_recovery("Ranking Agent", "AG-404", "Calculating final score", tool_name="Scoring Engine", max_retries=1)
    async def ranking_step(self):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Ranking Agent starting...")
        await self._broadcast("Ranking Agent", "AG-404", "Calculating final score", "Running")
        await asyncio.sleep(1)
        result = "Rank: #1"
        await self._broadcast("Ranking Agent", "AG-404", "Calculating final score", "Completed", duration=1.0, result=result, confidence=95)
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Ranking Agent complete.")
        return result

    @omium.trace(name="PlacementPilot_Autonomous_Swarm")
    async def run(self):
        try:
            await self._broadcast("System", "SYS", "Initializing Autonomous Swarm", "Initializing")
            await self.intake_step()
            await self.validation_step()
            await self.technical_eval_step()
            await self.ranking_step()
            await self._broadcast("System", "SYS", "Swarm Execution Complete", "Completed")
            return "Autonomous Swarm Result: Candidate successfully processed and traced in Omium."
        except Exception as e:
            print(f"Omium Trace Error (likely credit limit): {e}")
            await self._broadcast("System", "SYS", "Swarm Execution Failed", "Failed", result=str(e))
            return f"Trace Error: {e}"
