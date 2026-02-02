'use client'

import InventoryIcon from '@mui/icons-material/Inventory'
import LocalOfferIcon from '@mui/icons-material/LocalOffer'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import { useTheme } from '@mui/material/styles'
import Toolbar from '@mui/material/Toolbar'
import useMediaQuery from '@mui/material/useMediaQuery'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useGlobal } from '@/contexts/GlobalContext'
import { adminSignOut } from '@/lib/firebase/auth'

const AdminNavbar = () => {
  const { t } = useTranslation()
  const pathname = usePathname()
  const router = useRouter()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const { updateMessage } = useGlobal()

  const navItems = [
    {
      href: '/admin/products',
      label: t('ADMIN.NAV.PRODUCTS'),
      icon: <InventoryIcon />,
    },
    {
      href: '/admin/orders',
      label: t('ADMIN.NAV.ORDERS'),
      icon: <ShoppingCartIcon />,
    },
    {
      href: '/admin/coupons',
      label: t('ADMIN.NAV.COUPONS'),
      icon: <LocalOfferIcon />,
    },
  ]

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleSignout = async () => {
    try {
      // 直接使用 Firebase Auth 登出
      // Firebase Auth 會自動清除 token，不需要手動清除 cookie
      await adminSignOut()
      // AuthContext 會自動偵測到登出狀態變化
      router.push('/login')
    } catch {
      updateMessage(t('ADMIN.NAV.LOGOUT_ERROR'), 'danger')
    }
  }

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
      <List>
        {navItems.map(item => (
          <ListItem key={item.href} disablePadding>
            <ListItemButton
              component={Link}
              href={item.href}
              sx={{
                color:
                  pathname === item.href
                    ? theme.palette.primary.main
                    : 'inherit',
                '&:hover': {
                  color: theme.palette.primary.main,
                },
              }}
            >
              <Box sx={{ mr: 1 }}>{item.icon}</Box>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
        <ListItem disablePadding>
          <ListItemButton onClick={handleSignout}>
            <Box sx={{ mr: 1 }}>
              <LogoutIcon />
            </Box>
            <ListItemText primary={t('ADMIN.NAV.LOGOUT')} />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  )

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          backgroundColor: '#f8f9fa',
          color: 'inherit',
          borderBottom: '3px solid #d3d3d3',
          boxShadow: '0 3px 10px rgba(0, 0, 0, 0.15)',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Box
              component={Link}
              href="/"
              sx={{
                backgroundImage: 'url(/images/MapleStory.svg)',
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'left top',
                width: '129.802699896px',
                height: '50px',
                display: 'block',
                textIndent: '101%',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                mx: isMobile ? 'auto' : 0,
              }}
            >
              MapleStory
            </Box>
            {!isMobile && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                {navItems.map(item => (
                  <Button
                    key={item.href}
                    component={Link}
                    href={item.href}
                    startIcon={item.icon}
                    sx={{
                      color:
                        pathname === item.href
                          ? theme.palette.primary.main
                          : 'inherit',
                      fontWeight: 'bold',
                      position: 'relative',
                      '&:hover': {
                        color: theme.palette.primary.main,
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          width: '100%',
                          bottom: '-5px',
                          borderBottom: '3px solid #c1170c',
                        },
                      },
                      ...(pathname === item.href && {
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          width: '100%',
                          bottom: '-5px',
                          borderBottom: '3px solid #c1170c',
                        },
                      }),
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
                <Button
                  startIcon={<LogoutIcon />}
                  onClick={handleSignout}
                  sx={{
                    color: 'inherit',
                    fontWeight: 'bold',
                  }}
                >
                  {t('ADMIN.NAV.LOGOUT')}
                </Button>
              </Box>
            )}
          </Toolbar>
        </Container>
      </AppBar>
      <Box component="nav">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      <Toolbar />
    </>
  )
}

export default AdminNavbar
