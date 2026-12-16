import { useState } from "react"


export default function ExtensionDashboard({user}){

    return(
        <div>
           <p>Welcome, {user.firstName}</p>
        </div>
    )
}