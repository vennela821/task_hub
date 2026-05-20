import React, { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';
import Profile from './Profile';
import UserManager from './UserManager';

const defaultMenuList = [
    {mid: 1, menu: "Dashboard", icon: "dashboard.png"},
    {mid: 2, menu: "My Task", icon: "mytask.png"},
    {mid: 4, menu: "User Manager", icon: "usermanager.png"},
    {mid: 3, menu: "Task Manager", icon: "taskmanager.png"},
    {mid: 5, menu: "My Profile", icon: "myprofile.png"}
];

const roleMenus = {
    user: [1, 2, 5],
    manager: [1, 2, 4, 5],
    admin: [1, 2, 4, 3, 5]
};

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

function getRoleMenuList(userInfo){
    const jwtData = decodeToken(localStorage.getItem("token") || "");
    const userData = userInfo.user?.[0] || userInfo.user || userInfo;
    const roleData = userInfo.user?.[1] || userInfo.role || userInfo;
    const roleValue = [
        roleData.rolename,
        roleData.roleid,
        roleData.role,
        userData.rolename,
        userData.roleid,
        userData.role,
        userInfo.rolename,
        userInfo.roleid,
        userInfo.role,
        jwtData.rolename,
        jwtData.roleid,
        jwtData.role
    ].find((item) => item !== undefined && item !== null && typeof item !== "object" && item !== "");
    const role = String(roleValue || "").trim().toLowerCase();

    const menuIds = role === "3" || role === "admin"
        ? roleMenus.admin
        : role === "2" || role === "manager"
            ? roleMenus.manager
            : roleMenus.user;

    return menuIds.map((mid) => defaultMenuList.find((menu) => menu.mid === mid)).filter(Boolean);
}

const Home = () => {
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState("");
    const [token, setToken] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [activeComponent, setActiveComponent] = useState(null);
    const [activeMenu, setActiveMenu] = useState(0);

    useEffect(()=>{
        const storedtoken = localStorage.getItem("token");
        if(!storedtoken)
            logout();
        else{
            setToken(storedtoken);
            setIsProgress(true);
            callApi("GET", apibaseurl + "/user/uinfo", null, null, loadUinfo, storedtoken);
        }
    }, []);

    function loadUinfo(res){
        setIsProgress(false);
        if(res.code != 200)
            return;
        setFullname(res.fullname);
        setMenuList(getRoleMenuList(res));
    }

    function logout(){
        localStorage.clear();
        window.location.replace("/");
    }

    function loadModule(mid){
        setIsProgress(true);
        setActiveMenu(mid);
        const component = {
            4: <UserManager logout={logout} />,
            5: <Profile logout={logout} />
        };
        setActiveComponent(component[mid]);
        setIsProgress(false);
    }

    return (
        <div className='home'>
            <div className='home-header'>
                <img src="/logo.png" alt='' />
                <div className='info'>
                    {fullname}
                    <img src="/shutdown.png" alt='' onClick={()=>logout()} />
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
                    <ul>
                        {menuList.map((m)=>(
                            <li key={m.mid} className={activeMenu==m.mid? 'active': ''} onClick={()=>loadModule(m.mid)}><img src={imgurl + m.icon} alt='' />{m.menu}</li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>{activeComponent}</div>
            </div>
            <div className='home-footer'>Copyright @ 2026. All rights reserved.</div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;
