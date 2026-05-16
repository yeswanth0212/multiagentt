import asyncio
from functools import wraps
import traceback
from datetime import datetime
import omium

def with_autonomous_recovery(agent_name, agent_id, task_desc, tool_name="None", max_retries=3, cooldown=2, fallback_func=None):
    """
    Enterprise-grade autonomous recovery decorator with exponential backoff.
    Wraps agent execution steps to automatically catch failures, retry, and execute fallbacks.
    """
    def decorator(func):
        @wraps(func)
        async def wrapper(self, *args, **kwargs):
            attempt = 0
            
            while attempt <= max_retries:
                try:
                    if attempt > 0:
                        await self._broadcast(
                            agent_name, agent_id, task_desc, "Retrying", 
                            tool=tool_name, 
                            result=f"Retry attempt {attempt}/{max_retries} initiated after failure."
                        )
# Tag Omium span with retry info
                        try:
                            span = omium.get_current_span()
                            if span:
                                span.set_attribute("retry_attempt", attempt)
                                span.set_attribute("recovery_status", "retrying")
                        except: pass
                    
                    # Execute the primary function
                    result = await func(self, *args, **kwargs)
                    return result
                
                except Exception as e:
                    attempt += 1
                    error_msg = str(e)
                    
                    # Record exception in Omium if span exists
                    try:
                        span = omium.get_current_span()
                        if span:
                            span.record_exception(e)
                            span.set_attribute("error_detected", True)
                            span.set_attribute("error_reason", error_msg)
                    except: pass
                    
                    await self._broadcast(
                        agent_name, agent_id, task_desc, "Tool Error", 
                        tool=tool_name, 
                        result=f"Failure detected: {error_msg}. " + (f"Retrying in {cooldown ** attempt}s..." if attempt <= max_retries else "Max retries reached.")
                    )
                    
                    if attempt <= max_retries:
                        # Exponential backoff
                        await asyncio.sleep(cooldown ** attempt)
                    else:
                        if fallback_func:
                            await self._broadcast(
                                "Recovery Agent", "SYS-REC", f"Recovering {task_desc}", "Recovery Activated", 
                                tool=tool_name, 
                                result="Primary system failed. Initiating fallback protocol."
                            )
                            try:
                                span = omium.get_current_span()
                                if span:
                                    span.set_attribute("recovery_status", "fallback_activated")
                            except: pass
                            try:
                                # Execute fallback
                                fallback_result = await fallback_func(self, *args, **kwargs)
                                await self._broadcast(
                                    "Recovery Agent", "SYS-REC", f"Recovering {task_desc}", "Workflow Restored", 
                                    tool="Fallback Tool", 
                                    result="Fallback execution successful. Workflow integrity maintained.",
                                    confidence=94
                                )
                                if span:
                                    span.set_attribute("recovery_status", "restored")
                                return fallback_result
                            except Exception as fallback_error:
                                await self._broadcast(
                                    "Recovery Agent", "SYS-REC", f"Recovering {task_desc}", "Failed", 
                                    tool="Fallback Tool", 
                                    result=f"Critical Failure: Fallback also failed ({fallback_error})."
                                )
                                if span:
                                    span.set_attribute("recovery_status", "terminal_failure")
                                raise Exception(f"Primary and Fallback failed: {error_msg} | {fallback_error}")
                        else:
                            await self._broadcast(
                                "Recovery Agent", "SYS-REC", f"Recovering {task_desc}", "Failed", 
                                tool=tool_name, 
                                result="Critical Failure: No fallback available."
                            )
                            raise e

        return wrapper
    return decorator

