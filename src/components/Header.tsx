'use client'

import GitHubIcon from '@mui/icons-material/GitHub'
import HomeIcon from '@mui/icons-material/Home'
import InventoryIcon from '@mui/icons-material/Inventory'
import LoginIcon from '@mui/icons-material/Login'
import MenuIcon from '@mui/icons-material/Menu'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

const navItems = [
  { href: '/', label: '首頁', icon: <HomeIcon /> },
  { href: '/category', label: '所有商品', icon: <InventoryIcon /> },
  { href: '/customerOrder', label: '購物車', icon: <ShoppingCartIcon /> },
  {
    href: 'https://github.com/castle2668',
    label: '關於作者',
    icon: <GitHubIcon />,
    external: true,
  },
  { href: '/login', label: '登入', icon: <LoginIcon /> },
]

export default function Header() {
  const pathname = usePathname()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
      <List>
        {navItems.map(item => (
          <ListItem key={item.href} disablePadding>
            <ListItemButton
              component={item.external ? 'a' : Link}
              href={item.external ? item.href : undefined}
              to={item.external ? undefined : item.href}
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
              <Box sx={{ mr: 1 }}>{item.icon}</Box>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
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
                    component={item.external ? 'a' : Link}
                    href={item.external ? item.href : undefined}
                    to={item.external ? undefined : item.href}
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
      <Toolbar /> {/* Spacer for fixed AppBar */}
    </>
  )
}
