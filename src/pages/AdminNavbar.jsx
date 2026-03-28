import React from 'react';
import {
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Box,
} from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  setLoginStatus,
  setUserDetails,
  setUserId,
} from '../redux/authSlice'; // ✅ correct if within src/pages


function AdminNavbar() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userDetails = useSelector((state) => state.auth.userDetails);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(setLoginStatus(false));
    dispatch(setUserDetails({}));
    dispatch(setUserId(''));
    navigate('/loginadmin');
    handleMenuClose();
  };

  return (
    <div className='bg-blue-500 h-[65px] w-full'>
      <Toolbar className='flex justify-between items-center px-4 h-full text-white'>
        {/* Title Centered */}
        <Box className='flex-grow' sx={{ display: 'flex', justifyContent: 'center' }}>
          <Typography variant='h6' sx={{ fontSize: '20px', color: 'white' }}>
            Welcome to Hospital Management Admin Panel
          </Typography>
        </Box>

        {/* Account Dropdown */}
        <IconButton color='inherit' onClick={handleMenuOpen}>
          <AccountCircleIcon />
        </IconButton>

        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
          <MenuItem disabled>{userDetails?.email || 'Admin'}</MenuItem>
          <MenuItem onClick={handleLogout}>Logout</MenuItem>
        </Menu>
      </Toolbar>
    </div>
  );
}

export default AdminNavbar;
