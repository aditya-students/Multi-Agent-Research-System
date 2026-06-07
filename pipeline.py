from agents import build_reader_agent, build_search_agent, writer_chain,critic_chain
import json
import time

def run_research_pipeline(topic : str) -> dict:
    state = {}
    
    #search agent working 
    print("\n"+" ="*50)
    print("step 1 - search agent is working ...")
    print("="*50)
    
    search_agent = build_search_agent()
    search_result = search_agent.invoke({
        "messages": [("user",  f"Find recent, reliable and detailed information about: {topic}")]
    })
    state["search_results"] = search_result['messages'][-1].content
    
    print("\n search result ",state['search_results'])
    
    #step 2 - reader agent
    print("\n"+" ="*50)
    print("step 2 - reader agent is scraping top resources ...")
    print("="*50)
    
    reader_agent = build_reader_agent()
    reader_result = reader_agent.invoke({
         "messages": [("user",
            f"Based on the following search results about '{topic}', "
            f"pick the most relevant URL and scrape it for deeper content.\n\n"
            f"Search Results:\n{state['search_results'][:800]}"
        )]
    })
    
    state['scraped_content'] = reader_result['messages'][-1].content
    
    print("\nscraped content: \n", state['scraped_content'])
    
    #step 3 - writer chain
    print("\n"+" ="*50)
    print("step 3 - writer is drafting the report ...")
    print("="*50)
    
    research_combined = (
        f"SEARCH RESULTS : \n {state['search_results']} \n\n"
        f"DETAILED SCRAPED CONTENT : \n {state['scraped_content']}"
    )
    
    state['report'] = writer_chain.invoke({
        "topic" : topic,
        "research": research_combined
    })
    
    print("\n Final Report\n",state['report'])
    
    #critic report
    print("\n"+" ="*50)
    print("step 4 - critic is reviewing the report ...")
    print("="*50)
    
    state["feedback"] = critic_chain.invoke({
        "report": state["report"]
    })
    
    print("\n critic report \n", state['feedback'])
    
    return state


def stream_research_pipeline(topic: str):
    """
    Generator version of the pipeline that yields SSE-formatted JSON events.
    Each yield is a dict with: step, status ('start'|'done'|'error'), name, output
    """
    state = {}
    step_names = ["Search Agent", "Reader Agent", "Writer Chain", "Critic Chain"]

    # ── Step 1: Search Agent ──
    yield {"step": 1, "status": "start", "name": step_names[0]}
    t0 = time.time()
    try:
        search_agent = build_search_agent()
        search_result = search_agent.invoke({
            "messages": [("user", f"Find recent, reliable and detailed information about: {topic}")]
        })
        state["search_results"] = search_result['messages'][-1].content
        elapsed = round(time.time() - t0, 1)
        yield {"step": 1, "status": "done", "name": step_names[0], "output": state["search_results"], "time": elapsed}
    except Exception as e:
        yield {"step": 1, "status": "error", "name": step_names[0], "output": str(e)}
        return

    # ── Step 2: Reader Agent ──
    yield {"step": 2, "status": "start", "name": step_names[1]}
    t0 = time.time()
    try:
        reader_agent = build_reader_agent()
        reader_result = reader_agent.invoke({
            "messages": [("user",
                f"Based on the following search results about '{topic}', "
                f"pick the most relevant URL and scrape it for deeper content.\n\n"
                f"Search Results:\n{state['search_results'][:800]}"
            )]
        })
        state["scraped_content"] = reader_result['messages'][-1].content
        elapsed = round(time.time() - t0, 1)
        yield {"step": 2, "status": "done", "name": step_names[1], "output": state["scraped_content"], "time": elapsed}
    except Exception as e:
        yield {"step": 2, "status": "error", "name": step_names[1], "output": str(e)}
        return

    # ── Step 3: Writer Chain ──
    yield {"step": 3, "status": "start", "name": step_names[2]}
    t0 = time.time()
    try:
        research_combined = (
            f"SEARCH RESULTS : \n {state['search_results']} \n\n"
            f"DETAILED SCRAPED CONTENT : \n {state['scraped_content']}"
        )
        state["report"] = writer_chain.invoke({
            "topic": topic,
            "research": research_combined
        })
        elapsed = round(time.time() - t0, 1)
        yield {"step": 3, "status": "done", "name": step_names[2], "output": state["report"], "time": elapsed}
    except Exception as e:
        yield {"step": 3, "status": "error", "name": step_names[2], "output": str(e)}
        return

    # ── Step 4: Critic Chain ──
    yield {"step": 4, "status": "start", "name": step_names[3]}
    t0 = time.time()
    try:
        state["feedback"] = critic_chain.invoke({
            "report": state["report"]
        })
        elapsed = round(time.time() - t0, 1)
        yield {"step": 4, "status": "done", "name": step_names[3], "output": state["feedback"], "time": elapsed}
    except Exception as e:
        yield {"step": 4, "status": "error", "name": step_names[3], "output": str(e)}
        return

    # ── Pipeline Complete ──
    yield {"step": 0, "status": "complete", "name": "Pipeline", "report": state["report"], "feedback": state["feedback"]}


if __name__ == "__main__":
    topic = input("\n Enter a research topic : ")
    run_research_pipeline(topic)
