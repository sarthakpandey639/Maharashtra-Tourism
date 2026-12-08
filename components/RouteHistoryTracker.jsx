"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function TrackerInner(){
    const pathname = usePathname();
    const searchParams = useSearchParams();
    useEffect(()=>{
        if(!pathname) return;
        const query = searchParams?.toString();
        const fullPath = query ? `${pathname}?${query}` : pathname;
        const lastPath = sessionStorage.getItem("vizitorz_curr_path");
    
        if(lastPath&&lastPath!==fullPath&&!lastPath.startsWith("/profile")){
            sessionStorage.setItem("vizitorz_prev_path", lastPath);
        }
        sessionStorage.setItem("vizitorz_curr_path", fullPath);
    }, [pathname, searchParams]);

    return null;
}

export default function RouteHistoryTracker(){
    return(
        <Suspense fallback={null}>
            <TrackerInner />
        </Suspense>
    );
}