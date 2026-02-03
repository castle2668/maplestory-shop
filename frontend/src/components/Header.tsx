'use client'

import GitHubIcon from '@mui/icons-material/GitHub'
import HomeIcon from '@mui/icons-material/Home'
import InventoryIcon from '@mui/icons-material/Inventory'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import PersonIcon from '@mui/icons-material/Person'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import AppBar from '@mui/material/AppBar'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import { useTheme } from '@mui/material/styles'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth } from '@/contexts/AuthContext'

import LanguageSwitcher from './LanguageSwitcher'

const Header = () => {
  const { t } = useTranslation()
  const pathname = usePathname()
  const theme = useTheme()
  const { user, isAuthenticated, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleUserMenuClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = async () => {
    handleUserMenuClose()
    await logout()
  }

  const navItems = [
    { href: '/', label: t('NAV.HOME'), icon: <HomeIcon /> },
    { href: '/category', label: t('NAV.PRODUCTS'), icon: <InventoryIcon /> },
    {
      href: '/customerOrder',
      label: t('NAV.CART'),
      icon: <ShoppingCartIcon />,
    },
    {
      href: 'https://github.com/castle2668',
      label: t('NAV.ABOUT'),
      icon: <GitHubIcon />,
      external: true,
    },
  ]

  const drawer = (
    <Box sx={{ textAlign: 'center' }}>
      <List>
        {navItems.map(item => (
          <ListItem key={item.href} onClick={handleDrawerToggle}>
            <ListItemButton
              component={item.external ? 'a' : Link}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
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
              <Stack direction="row" spacing={1}>
                {item.icon}
                <ListItemText primary={item.label} />
              </Stack>
            </ListItemButton>
          </ListItem>
        ))}
        {isAuthenticated ? (
          <>
            {user?.role === 'ADMIN' && (
              <ListItem onClick={handleDrawerToggle}>
                <ListItemButton component={Link} href="/admin/products">
                  <Stack direction="row" spacing={1}>
                    <PersonIcon />
                    <ListItemText primary="管理後台" />
                  </Stack>
                </ListItemButton>
              </ListItem>
            )}
            <ListItem
              onClick={() => {
                handleDrawerToggle()
                logout()
              }}
            >
              <ListItemButton>
                <Stack direction="row" spacing={1}>
                  <LogoutIcon />
                  <ListItemText primary="登出" />
                </Stack>
              </ListItemButton>
            </ListItem>
          </>
        ) : (
          <ListItem onClick={handleDrawerToggle}>
            <ListItemButton component={Link} href="/login">
              <Stack direction="row" spacing={1}>
                <LoginIcon />
                <ListItemText primary={t('NAV.LOGIN')} />
              </Stack>
            </ListItemButton>
          </ListItem>
        )}
        <ListItem>
          <LanguageSwitcher />
        </ListItem>
      </List>
    </Box>
  )

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          backgroundColor: 'white',
          color: 'inherit',
          borderBottom: '3px solid #d3d3d3',
          boxShadow: '0 3px 10px rgba(0, 0, 0, 0.15)',
          minHeight: 64,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            height={64}
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            {/* Menu Button */}
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerToggle}
              sx={{ display: { xs: 'flex', md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            {/* Logo */}
            <Box
              component={Link}
              href="/"
              sx={{
                backgroundImage: 'url(/images/MapleStory.svg)',
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'left top',
                width: '130px',
                height: '50px',
                display: 'block',
                textIndent: '101%',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                mx: { xs: 'auto', md: 0 },
                textAlign: { xs: 'center', md: 'left' },
              }}
            >
              MapleStory
            </Box>
            {/* Navigation Buttons */}
            <Box
              sx={{
                display: { xs: 'none', md: 'flex' },
                gap: 2,
                alignItems: 'center',
              }}
            >
              {navItems.map(item => (
                <Button
                  key={item.href}
                  component={item.external ? 'a' : Link}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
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
                        bottom: '-4px',
                        borderBottom: '3px solid #c1170c',
                      },
                    },
                    ...(pathname === item.href && {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        width: '100%',
                        bottom: '-4px',
                        borderBottom: '3px solid #c1170c',
                      },
                    }),
                  }}
                >
                  {item.label}
                </Button>
              ))}

              {/* 登入/用戶選單 */}
              {isAuthenticated ? (
                <>
                  <IconButton onClick={handleUserMenuOpen} size="small">
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor:
                          user?.role === 'ADMIN' ? 'primary.main' : 'grey.500',
                        fontSize: '0.875rem',
                      }}
                    >
                      {user?.name?.[0] || user?.email?.[0]?.toUpperCase()}
                    </Avatar>
                  </IconButton>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleUserMenuClose}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                  >
                    <MenuItem disabled sx={{ opacity: 1 }}>
                      {user?.email}
                    </MenuItem>
                    {user?.role === 'ADMIN' && (
                      <MenuItem
                        component={Link}
                        href="/admin/products"
                        onClick={handleUserMenuClose}
                      >
                        <PersonIcon sx={{ mr: 1 }} /> 管理後台
                      </MenuItem>
                    )}
                    <MenuItem onClick={handleLogout}>
                      <LogoutIcon sx={{ mr: 1 }} /> 登出
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Button
                  component={Link}
                  href="/login"
                  startIcon={<LoginIcon />}
                  sx={{
                    color:
                      pathname === '/login'
                        ? theme.palette.primary.main
                        : 'inherit',
                    fontWeight: 'bold',
                  }}
                >
                  {t('NAV.LOGIN')}
                </Button>
              )}

              <LanguageSwitcher />
            </Box>
          </Stack>
        </Container>
      </AppBar>
      <Box component="nav">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: 240 },
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      <Box height={64} />
    </>
  )
}

export default Header
