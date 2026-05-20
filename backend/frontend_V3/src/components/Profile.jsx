import React, { useEffect, useState } from 'react';
import './Profile.css';
import ProgressBar from './ProgressBar';
import { apibaseurl, callApi, imgurl } from '../lib';

const Profile = ({logout}) => {
    const [data, setData] = useState(null);
    const [token, setToken] = useState("");
    const [isProgress, setIsProgress] = useState("");

    useEffect(()=>{
        const storedtoken = localStorage.getItem("token");
        if(storedtoken == undefined || storedtoken == "")
            return logout();
            
        setToken(storedtoken);
        setIsProgress(true);
        callApi("GET", apibaseurl + "/user/uinfo", null, null, loadData, storedtoken);
    },[]);

    function loadData(res){
        if(res.code != 200)
            return logout();

        const profileData = normalizeProfile(res);
        setData(profileData);

        if(profileData.phone === "Not available" || profileData.email === "Not available")
            return callApi("GET", apibaseurl + "/user/profile", null, null, (profileRes) => loadProfileDetails(profileRes, profileData), localStorage.getItem("token"));

        setIsProgress(false);
    }

    function decodeToken(jwtToken){
        try{
            const payload = jwtToken.split(".")[1];
            const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
            return JSON.parse(atob(base64));
        }
        catch{
            return {};
        }
    }

    function valueOrFallback(...values){
        return values.find((value) => value !== undefined && value !== null && value !== "") || "Not available";
    }

    function normalizeProfile(res){
        const jwtData = decodeToken(localStorage.getItem("token") || "");
        const userData = res.user?.[0] || res.user || res;
        const roleData = res.user?.[1] || res.role || res;

        return {
            fullname: valueOrFallback(userData.fullname, res.fullname, jwtData.fullname, jwtData.name),
            phone: valueOrFallback(userData.phone, res.phone, jwtData.phone),
            email: valueOrFallback(userData.email, res.email, jwtData.email, jwtData.sub),
            rolename: valueOrFallback(roleData.rolename, res.rolename, jwtData.rolename, jwtData.role)
        };
    }

    function loadProfileDetails(res, profileData){
        if(res.code === 200){
            const details = normalizeProfile(res);
            setData({
                fullname: valueOrFallback(details.fullname, profileData.fullname),
                phone: valueOrFallback(details.phone, profileData.phone),
                email: valueOrFallback(details.email, profileData.email),
                rolename: valueOrFallback(details.rolename, profileData.rolename)
            });
        }

        setIsProgress(false);
    }
    
    if(!data) return ("");

    return (
        <div className='profile'>
            <div className='container'>
                <div className='info'>
                    <img src={imgurl + "user.png"} alt='' />
                    <div className='info-data'>
                        <label>{data.fullname}</label>
                        <span>{data.rolename}</span>
                    </div>
                </div>
                <div className='details'>
                    <div className='grid'>
                        <span>Name</span>
                        <span>{data.fullname}</span>
                    </div>
                    <div className='grid'>
                        <span>Phone Number</span>
                        <span>{data.phone}</span>
                    </div>
                    <div className='grid'>
                        <span>Email</span>
                        <span>{data.email}</span>
                    </div>
                    <div className='grid'>
                        <span>Role</span>
                        <span>{data.rolename}</span>
                    </div>
                </div>
            </div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Profile;
